import { useAuthStore } from "@/store/authStore";
import { Text, View } from "react-native";

const Page = () => {
  const { user } = useAuthStore();

  return (
    <View>
      <Text>Welcome: {user?.username}</Text>
      <Text>Email: {user?.email}</Text>
    </View>
  );
};

export default Page;
