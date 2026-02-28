import NetInfo from "@react-native-community/netinfo";

export const isOnlineNow = async () => {
    const state = await NetInfo.fetch();
    // isInternetReachable can be null sometimes; handle safely
    const reachable = state.isInternetReachable;
    return !!state.isConnected && (reachable === null ? true : !!reachable);
};