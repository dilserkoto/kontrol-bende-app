import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Pressable,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function formatTimeLabel(date) {
  const now = new Date();
  const today =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(now.getDate() + 1);
  const tomorrow =
    date.getFullYear() === tomorrowDate.getFullYear() &&
    date.getMonth() === tomorrowDate.getMonth() &&
    date.getDate() === tomorrowDate.getDate();

  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const dateLabel = today
    ? "Bugün"
    : tomorrow
      ? "Yarın"
      : `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`;
  return `${dateLabel}, ${hh}:${mm}`;
}

const Ekle = () => {
  const [taskName, setTaskName] = useState("");
  const [category, setCategory] = useState("Ev");
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date();
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5);
    return d;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [proofEnabled, setProofEnabled] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const router = useRouter();

  // Tema yükle
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem("theme");
        setIsDarkMode(storedTheme === "dark");
      } catch (e) {
        console.warn("Tema yüklenemedi", e);
      }
    };
    loadTheme();

    const interval = setInterval(loadTheme, 500);
    return () => clearInterval(interval);
  }, []);

  const bgColor = isDarkMode ? "bg-gray-900" : "bg-[#FAF9F6]";
  const textColor = isDarkMode ? "text-white" : "text-slate-800";
  const textSecondary = isDarkMode ? "text-gray-300" : "text-slate-600";
  const cardBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const borderColor = isDarkMode ? "border-gray-700" : "border-slate-200";
  const inputBg = isDarkMode ? "bg-gray-800" : "bg-white";

  return (
    <SafeAreaView className={`flex-1 ${bgColor}`}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      {/* Header */}
      <View className="w-full px-5 py-3 self-start">
        <Text className={`font-bold text-2xl text-center ${textColor}`}>
          Yeni Görev Ekle
        </Text>
      </View>

      {/* Görev Adı */}
      <View className="mt-4 px-5">
        <Text className={`text-lg ${textSecondary} font-bold`}>Görev Adı</Text>

        <TextInput
          className={`${inputBg} border ${borderColor} rounded-lg p-6 mt-2 ${textColor}`}
          placeholder="Neyi başarmak istersiniz?"
          placeholderTextColor={isDarkMode ? "#9CA3AF" : "#94A3B8"}
          value={taskName}
          onChangeText={setTaskName}
        />
      </View>

      {/* Kategori */}
      <View className="mt-6 px-5">
        <Text className={`text-sm ${textSecondary} mb-2`}>Kategori</Text>
        <View className="flex-row gap-3">
          {["Ev", "Ofis", "Sabah", "Gece"].map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                className={`px-5 py-3 rounded-full border ${
                  active
                    ? "bg-cyan-100 border-cyan-400"
                    : `${cardBg} ${borderColor}`
                }`}
              >
                <Text
                  className={`font-semibold ${
                    active ? "text-cyan-700" : textSecondary
                  }`}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Zaman */}
      <View className="mt-6 px-5">
        <Text className={`text-sm ${textSecondary} mb-2`}>Ne Zaman</Text>
        <View
          className={`${cardBg} border ${borderColor} rounded-xl px-4 py-4`}
        >
          <Pressable onPress={() => setShowDatePicker(true)} className="mb-2">
            <Text className={`${textSecondary} text-sm`}>Tarih</Text>
            <Text className={`${textColor} font-semibold`}>
              {formatTimeLabel(scheduledAt).split(",")[0]}
            </Text>
          </Pressable>

          <Pressable onPress={() => setShowTimePicker(true)}>
            <Text className={`${textSecondary} text-sm`}>Saat</Text>
            <Text className={`${textColor} font-semibold`}>
              {formatTimeLabel(scheduledAt).split(",")[1].trim()}
            </Text>
          </Pressable>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={scheduledAt}
            mode="date"
            display="calendar"
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) {
                const newDate = new Date(scheduledAt);
                newDate.setFullYear(
                  date.getFullYear(),
                  date.getMonth(),
                  date.getDate(),
                );
                setScheduledAt(newDate);
              }
            }}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={scheduledAt}
            mode="time"
            display="spinner"
            onChange={(event, date) => {
              setShowTimePicker(false);
              if (date) {
                const newDate = new Date(scheduledAt);
                newDate.setHours(date.getHours(), date.getMinutes(), 0, 0);
                setScheduledAt(newDate);
              }
            }}
          />
        )}
      </View>

      {/* Hatırlatıcı */}
      <View
        className={`mt-4 px-5 ${cardBg} rounded-xl border ${borderColor} py-4`}
      >
        <View className="flex-row justify-between items-center">
          <View>
            <Text className={`${textColor} font-semibold`}>Hatırlatıcı</Text>
            <Text className={`${textSecondary} text-sm`}>Beni bilgilendir</Text>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            thumbColor={reminderEnabled ? "#22d3ee" : "#e5e7eb"}
            trackColor={{ true: "#a5f3fc", false: "#e5e7eb" }}
          />
        </View>
      </View>

      {/* Kontrol kanıtı */}
      <View
        className={`mt-4 px-5 ${isDarkMode ? "bg-green-900" : "bg-[#E8F7F1]"} rounded-xl py-4 border ${isDarkMode ? "border-green-700" : "border-[#b8e5d4]"}`}
      >
        <View className="flex-row justify-between items-center">
          <View className="flex-1 pr-3">
            <Text className={`${textColor} font-semibold`}>
              Kontrol kanıtı etkin
            </Text>
            <Text className={`${textSecondary} text-sm mt-1`}>
              Görev bitince hızlı bir fotoğraf çekerek kanıtla.
            </Text>
          </View>
          <Switch
            value={proofEnabled}
            onValueChange={setProofEnabled}
            thumbColor={proofEnabled ? "#22d3ee" : "#e5e7eb"}
            trackColor={{ true: "#a5f3fc", false: "#e5e7eb" }}
          />
        </View>
      </View>

      {/* Kaydet Butonu */}
      <View className="mt-auto mb-20 ">
        <TouchableOpacity
          className="bg-cyan-400 rounded-lg p-4 m-5 items-center justify-center border border-cyan-400 hover:bg-cyan-500 "
          onPress={async () => {
            let notificationId = "";
            if (reminderEnabled) {
              const perm = await Notifications.getPermissionsAsync();
              if (perm.status !== "granted") {
                await Notifications.requestPermissionsAsync();
              }
              const perm2 = await Notifications.getPermissionsAsync();
              if (perm2.status === "granted") {
                // SDK 54: trigger nesnesi type/seconds ile tanımlanmalı
                // Eğer kullanıcı geçmiş bir tarih/saat seçtiyse, hedef tarihi gün gün ileri alarak
                // gelecekteki ilk uygun zamana ayarla. (Kullanıcı yarın veya daha ilerisi için de seçebilir.)
                const now = new Date();
                let target = new Date(scheduledAt);
                let diffMs = target.getTime() - now.getTime();
                while (diffMs <= 0) {
                  target = new Date(target.getTime() + 24 * 60 * 60 * 1000);
                  diffMs = target.getTime() - now.getTime();
                }

                const diffSeconds = Math.ceil(diffMs / 1000);

                // Not: Fiziksel olarak telefon kapalıyken (güç kapalı) yerel bildirim teslimatı garanti edilemez.
                // Cihaz kapalıyken bile kesin teslimat isteniyorsa uzak bildirim (push) altyapısı gerekir.
                notificationId = await Notifications.scheduleNotificationAsync({
                  content: {
                    title: "Görev zamanı",
                    body: taskName.trim(),
                    sound: true,
                  },
                  trigger: {
                    seconds: diffSeconds,
                    type: Notifications.SchedulableTriggerInputTypes
                      .TIME_INTERVAL,
                  },
                });
              }
            }

            router.push({
              pathname: "/(Tabs)",
              params: {
                taskName,
                category,
                time: formatTimeLabel(scheduledAt),
                scheduledAt: scheduledAt.toISOString(),
                reminderEnabled: reminderEnabled.toString(),
                proofEnabled: proofEnabled.toString(),
                notificationId,
              },
            });
          }}
          disabled={!taskName.trim()}
          style={{ opacity: taskName.trim() ? 1 : 0.5 }}
        >
          <Text
            className={`${isDarkMode ? "text-white" : "text-gray-700"} font-bold`}
          >
            Kaydet
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Ekle;
