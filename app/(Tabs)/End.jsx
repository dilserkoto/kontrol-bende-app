import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const End = () => {
  const [userName, setUserName] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Kullanıcı bilgilerini yükle
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedName = await AsyncStorage.getItem("userName");
        const storedImage = await AsyncStorage.getItem("profileImage");
        const storedTheme = await AsyncStorage.getItem("theme");
        
        if (storedName) setUserName(storedName);
        if (storedImage) setProfileImage(storedImage);
        if (storedTheme === "dark") setIsDarkMode(true);
      } catch (e) {
        console.warn("Kullanıcı verileri yüklenemedi", e);
      }
    };
    loadUserData();
  }, []);

  // Tema değişikliğini kaydet
  useEffect(() => {
    AsyncStorage.setItem("theme", isDarkMode ? "dark" : "light").catch(() => {});
  }, [isDarkMode]);

  // Profil fotoğrafı seç
  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      const uri = result.assets[0].uri;
      setProfileImage(uri);
      // Otomatik kaydetme - sadece butona basınca kaydedilecek
    }
  };

  // Kullanıcı adını güncelle (sadece state)
  const updateUserName = (name) => {
    setUserName(name);
  };

  // Bilgileri kaydet
  const saveUserInfo = async () => {
    try {
      if (userName.trim()) {
        await AsyncStorage.setItem("userName", userName.trim());
      }
      if (profileImage) {
        await AsyncStorage.setItem("profileImage", profileImage);
      }
      Alert.alert("Başarılı", "Bilgileriniz kaydedildi!");
    } catch (e) {
      Alert.alert("Hata", "Bilgiler kaydedilirken bir hata oluştu.");
      console.warn("Bilgiler kaydedilemedi", e);
    }
  };

  // LinkedIn'e git
  const openLinkedIn = () => {
    Linking.openURL("https://www.linkedin.com/in/dilşer-koto/");
  };

  const bgColor = isDarkMode ? "bg-gray-900" : "bg-[#FAF9F6]";
  const textColor = isDarkMode ? "text-white" : "text-slate-800";
  const textSecondary = isDarkMode ? "text-gray-300" : "text-slate-600";
  const cardBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const borderColor = isDarkMode ? "border-gray-700" : "border-slate-200";

  return (
    <SafeAreaView className={`flex-1 ${bgColor}`}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Başlık */}
        <View className="px-5 mt-4 mb-6 ">
          <Text className={`text-2xl font-bold text-center ${textColor}`}>
            Kullanıcı Profili
          </Text>
        </View>

        {/* Profil Bilgileri */}
        <View className={`mx-5 mb-6 ${cardBg} rounded-2xl p-6 shadow-sm ${borderColor} border`}>
          {/* Profil Fotoğrafı */}
          <Pressable onPress={pickImage} className="items-center mb-4">
            <View className="relative">
              <Image
                source={
                  profileImage
                    ? { uri: profileImage }
                    : require("../../assets/images/pp.jpg")
                }
                className="w-32 h-32 rounded-full"
              />
              <View className="absolute bottom-0 right-0 bg-cyan-500 rounded-full p-2 border-2 border-white">
                <Text className="text-white text-lg">📷</Text>
              </View>
            </View>
            <Text className={`mt-2 ${textSecondary} text-sm`}>
              Fotoğrafı değiştirmek için tıklayın
            </Text>
          </Pressable>

          {/* Kullanıcı Adı */}
          <View className="mt-4">
            <Text className={`text-sm font-semibold mb-2 ${textSecondary}`}>
              Kullanıcı Adı
            </Text>
            <TextInput
              className={`${cardBg} border ${borderColor} rounded-xl px-4 py-3 ${textColor}`}
              placeholder="Adınızı girin"
              placeholderTextColor={isDarkMode ? "#9CA3AF" : "#94A3B8"}
              value={userName}
              onChangeText={updateUserName}
            />
          </View>

          {/* Kaydet Butonu */}
          <TouchableOpacity
            onPress={saveUserInfo}
            className="bg-cyan-500 rounded-xl px-6 py-4 mt-6 items-center justify-center"
          >
            <Text className="text-white font-bold text-lg">
              Bilgilerimi Kaydet
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tema Seçeneği */}
        <View className={`mx-5 mb-6 ${cardBg} rounded-2xl p-6 shadow-sm ${borderColor} border`}>
          <View className="flex-row justify-between items-center">
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${textColor}`}>
                Tema
              </Text>
              <Text className={`text-sm mt-1 ${textSecondary}`}>
                {isDarkMode ? "Karanlık mod aktif" : "Aydınlık mod aktif"}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              thumbColor={isDarkMode ? "#22d3ee" : "#e5e7eb"}
              trackColor={{ true: "#a5f3fc", false: "#e5e7eb" }}
            />
          </View>
        </View>

        {/* Destek */}
        <View className="mx-5 mb-6">
          <Pressable
            onPress={openLinkedIn}
            className={`${cardBg} rounded-2xl p-6 shadow-sm ${borderColor} border flex-row items-center justify-between`}
          >
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${textColor}`}>
                Destek
              </Text>
              <Text className={`text-sm mt-1 ${textSecondary}`}>
                LinkedIn hesabımıza ulaşın
              </Text>
            </View>
            <Text className={`text-2xl ${textSecondary}`}>→</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default End;
