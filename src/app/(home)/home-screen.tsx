import { useAuth, useClerk, useUser } from "@clerk/expo";
import { Redirect } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  return (
    <View>
      <Text className="text-red-500">Home</Text>
      <Text className="text-red-500">Hello, {user?.firstName || "there"}!</Text>
      <Pressable className="bg-blue-500 p-2 rounded" onPress={() => signOut()}>
        <Text className="text-white">Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({});
