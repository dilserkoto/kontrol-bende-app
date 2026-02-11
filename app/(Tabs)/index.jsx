import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const Index = () => {
  const { taskName, category, time, reminderEnabled, proofEnabled } =
    useLocalSearchParams();
  const [tasks, setTasks] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [photoModalUri, setPhotoModalUri] = useState(null);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [userName, setUserName] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const isToday = (iso) => {
    if (!iso) return false;
    const d = new Date(iso);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };

  const todayTasks = tasks.filter((t) => isToday(t.createdAt));
  const todayCompleted = completed.filter((t) => isToday(t.createdAt));
  const totalTodayCount = todayTasks.length + todayCompleted.length;
  const completedTodayCount = todayCompleted.length;
  const progressRatio =
    totalTodayCount === 0 ? 0 : completedTodayCount / totalTodayCount;
  const progressPercent = Math.round(progressRatio * 100);

  // Depodan eski görevleri yükle
  useEffect(() => {
    const load = async () => {
      try {
        const storedTasks = await AsyncStorage.getItem("tasks");
        const storedCompleted = await AsyncStorage.getItem("completedTasks");
        const storedName = await AsyncStorage.getItem("userName");
        const storedImage = await AsyncStorage.getItem("profileImage");
        const storedTheme = await AsyncStorage.getItem("theme");
        
        if (storedTasks) {
          const parsed = JSON.parse(storedTasks);
          // eski kayıtlar için createdAt ekle
          const normalized = Array.isArray(parsed)
            ? parsed.map((t) => ({
                ...t,
                createdAt: t.createdAt || t.completedAt || new Date().toISOString(),
              }))
            : [];
          setTasks(normalized);
        }
        if (storedCompleted) {
          const parsed = JSON.parse(storedCompleted);
          const normalized = Array.isArray(parsed)
            ? parsed.map((t) => ({
                ...t,
                createdAt: t.createdAt || t.completedAt || new Date().toISOString(),
                completedAt: t.completedAt || new Date().toISOString(),
              }))
            : [];
          setCompleted(normalized);
        }
        if (storedName) setUserName(storedName);
        if (storedImage) setProfileImage(storedImage);
        if (storedTheme === "dark") setIsDarkMode(true);
      } catch (e) {
        console.warn("Görevler yüklenemedi", e);
      }
    };

    load();
  }, []);

  // Tema ve kullanıcı bilgilerini dinle
  useEffect(() => {
    const checkData = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem("theme");
        const storedName = await AsyncStorage.getItem("userName");
        const storedImage = await AsyncStorage.getItem("profileImage");
        
        setIsDarkMode(storedTheme === "dark");
        if (storedName) setUserName(storedName);
        if (storedImage) setProfileImage(storedImage);
      } catch (e) {
        console.warn("Veriler yüklenemedi", e);
      }
    };
    
    checkData();
    const interval = setInterval(checkData, 500);
    return () => clearInterval(interval);
  }, []);

  // Yeni parametreyle gelen görevleri ekle
  useEffect(() => {
    if (!taskName) return;

    setTasks((prev) => [
      {
        id: Date.now().toString(),
        name: taskName,
        category: category || "Genel",
        time: time || "🕒",
        reminder: reminderEnabled === "true",
        proof: proofEnabled === "true",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, [taskName, category, time, reminderEnabled, proofEnabled]);

  // Değiştikçe depoya yaz
  useEffect(() => {
    AsyncStorage.setItem("tasks", JSON.stringify(tasks)).catch(() => {});
  }, [tasks]);

  useEffect(() => {
    AsyncStorage.setItem("completedTasks", JSON.stringify(completed)).catch(
      () => {}
    );
  }, [completed]);

  const completeTaskWithPhoto = async (task) => {
    if (task.proof) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return;

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.7,
        allowsEditing: true,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      setCompleted((prev) => [
        {
          ...task,
          completedAt: new Date().toISOString(),
          photoUri: uri,
          createdAt: task.createdAt || new Date().toISOString(),
        },
        ...prev,
      ]);
    } else {
      setCompleted((prev) => [
        {
          ...task,
          completedAt: new Date().toISOString(),
          photoUri: "",
          createdAt: task.createdAt || new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setTasks((prev) => prev.filter((t) => t.id !== task.id));
  };

  const bgColor = isDarkMode ? "bg-gray-900" : "bg-[#FAF9F6]";
  const textColor = isDarkMode ? "text-white" : "text-slate-800";
  const textSecondary = isDarkMode ? "text-gray-300" : "text-slate-600";
  const cardBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const progressBg = isDarkMode ? "bg-gray-700" : "bg-slate-200";
  const completedBg = isDarkMode ? "bg-green-800" : "bg-lime-200";
  const completedText = isDarkMode ? "text-green-200" : "text-gray-700";

  return (
    <SafeAreaView className={`flex-1 ${bgColor}`}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* HEADER */}
        <View className="flex-row items-center justify-between px-5 mt-4 top-6 right-2">
          {/* Sol taraf: profil + yazılar */}
          <View className="flex-row items-center gap-3">
            <Image
              source={
                profileImage
                  ? { uri: profileImage }
                  : require("../../assets/images/pp.jpg")
              }
              className="w-[60px] h-[60px] rounded-full"
            />

            <View>
              <Text className={`text-sm ${textSecondary}`}>
                {userName ? `Hoş geldiniz, ${userName}` : "Hoş geldiniz"}
              </Text>
              <Text className={`text-xl font-bold ${textColor}`}>
                Her şey kontrol altında
              </Text>
            </View>
          </View>

       
        </View>

      {/* BUGÜNKÜ RUTİN */}
      <View className="mt-8 px-5">
        <View className="flex-row justify-between items-center mb-2">
          <View>
            <Text className={`text-lg font-semibold ${textColor}`}>
              Bugünkü Rutin
            </Text>
            <Text className={textSecondary}>Harika gidiyorsun</Text>
          </View>

          <Text className="text-cyan-500 font-semibold">
            {completedTodayCount} / {totalTodayCount} tamam
          </Text>
        </View>

        {/* Progress bar */}
        <View className={`h-2 ${progressBg} rounded-full overflow-hidden`}>
          <View
            className="h-full bg-cyan-400 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </View>
      </View>

      {/* BUGÜNKÜ GÖREVLER */}
      <View className="mt-8 px-5">
        <View className="flex-row justify-between mb-4">
          <Text className={`text-lg font-semibold ${textColor}`}>
            Bugünkü Görevler
          </Text>
          <Pressable>
            <Text className="text-cyan-500 font-semibold">Tümünü Gör</Text>
          </Pressable>
        </View>

        {/* Dinamik görev kartları */}
        {tasks.length === 0 ? (
          <View className={`${cardBg} rounded-2xl px-4 py-4 mb-4 shadow-sm`}>
            <Text className={textSecondary}>
              Henüz görev eklemediniz. Yukarıdaki Ekle sekmesinden oluşturun.
            </Text>
          </View>
        ) : (
          tasks.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => completeTaskWithPhoto(item)}
              className={`${cardBg} rounded-2xl px-4 py-4 mb-4 flex-row items-center justify-between shadow-sm`}
            >
              <View className="flex-row items-center gap-3">
                <View className="w-6 h-6 rounded-md border border-cyan-300" />
                <View>
                  <Text className={`font-semibold ${textColor}`}>
                    {item.name}
                  </Text>
                  <Text className={`${textSecondary} text-sm`}>
                    {item.time || "🕒"}
                  </Text>
                  <Text className={`text-xs ${isDarkMode ? "text-gray-400" : "text-slate-400"} mt-1`}>
                    {item.category} · {item.reminder ? "Bildirim açık" : "Sessiz"}
                  </Text>
                </View>
              </View>
              {item.proof && <Text className={`${textSecondary} text-lg`}>📷</Text>}
            </Pressable>
          ))
        )}
      </View>

      {/* Tamamlandı */}
      <View className="mt-6 px-5">
        <Text className={`font-bold ${textSecondary}`}>Tamamlandı</Text>
        {completed.length === 0 ? (
          <View className={`mt-3 ${cardBg} rounded-2xl px-4 py-4 shadow-sm`}>
            <Text className={textSecondary}>
              Henüz tamamlanan görev yok.
            </Text>
          </View>
        ) : (
          completed.map((item) => (
            <Pressable
              key={`${item.id}-done`}
              className={`${completedBg} rounded-xl mt-4 shadow-md px-4 py-4 flex-row items-center justify-between`}
              onPress={() => {
                if (!item.photoUri) return;
                setPhotoModalUri(item.photoUri);
                setPhotoModalVisible(true);
              }}
            >
              <View className="flex-1 pr-3">
                <Text className={`text-xl font-bold line-through ${completedText}`}>
                  {item.name}
                </Text>
                <Text className={`text-sm ${completedText} mt-1`}>
                  {item.time || ""}
                </Text>
              </View>
              {item.photoUri ? (
                <Image
                  source={{ uri: item.photoUri }}
                  className="w-16 h-16 rounded-lg"
                />
              ) : (
                <Text className={completedText}>✓</Text>
              )}
            </Pressable>
          ))
        )}
      </View>

      <Modal
        visible={photoModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setPhotoModalVisible(false)}
      >
        <View className="flex-1 bg-black/90 justify-center items-center">
          <Pressable
            className="absolute top-12 right-6 w-10 h-10 rounded-full bg-white/20 items-center justify-center"
            onPress={() => setPhotoModalVisible(false)}
          >
            <Text className="text-white text-2xl">×</Text>
          </Pressable>
          {photoModalUri ? (
            <Image
              source={{ uri: photoModalUri }}
              style={{ width: "90%", height: "70%", borderRadius: 16 }}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>

      </ScrollView>
    </SafeAreaView>
  );
};

export default Index;
