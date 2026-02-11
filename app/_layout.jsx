import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import "../global.css";

function RootLayoutInner() {
  const router = useRouter();

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      // Bildirime tıklanınca ana sekmeye git
      router.push("/(Tabs)");
    });

    return () => sub.remove();
  }, [router]);

  return (
    <Stack>
      <Stack.Screen name="(Tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default RootLayoutInner;