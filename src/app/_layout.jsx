import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import GlobalLoader from "@/components/ui/GlobalLoader";
import { ToastProvider } from "@/components/ui/Toast";
import { tokenManager } from "@/services";
import { useColorScheme } from "@/utils/use-color-scheme";
import { Provider, useDispatch } from "react-redux";
import { initializeAuth } from "../redux/auth/authSlice";
import { store } from "./../redux/store";

function AppInitializer({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const init = async () => {
      const authData = await tokenManager.getAuthData();
      console.log("SecureStore authData:", authData);

      dispatch(initializeAuth());
    };
    init();
  }, [dispatch]);

  return children;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const MyTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#000",
    card: "#000",
    border: "#000",
  },
};


  return (
    <Provider store={store}>
      <AppInitializer>
        <SafeAreaProvider>
          <ThemeProvider
            value={MyTheme}
          >
            <Slot />
            <StatusBar style="light" />
            <ToastProvider />
            <GlobalLoader />
          </ThemeProvider>
        </SafeAreaProvider>
      </AppInitializer>
    </Provider>
  );
}