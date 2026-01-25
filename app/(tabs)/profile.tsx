import { useAuthStore } from "@/store/authStore";
import React from "react";
import { Button, Text, View } from "react-native";

const ProfileScreen = () => {
  const { logout } = useAuthStore();

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Profile Screen</Text>
      <Button title="Sign Out" onPress={logout} />
    </View>
  );
};

export default ProfileScreen;
