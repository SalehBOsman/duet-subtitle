import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { makeStore } from "./preferences";
const failed = () =>
  Alert.alert(
    "Preferences unavailable",
    "Changes may only last for this session.",
  );
export const usePrefs = makeStore(
  {
    ...AsyncStorage,
    setItem: (k, v) => AsyncStorage.setItem(k, v).catch(failed),
  },
  failed,
);
