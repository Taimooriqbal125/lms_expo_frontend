import EventFormScreen from "@/components/common/EventFormScreen";
import { useLocalSearchParams } from "expo-router";

export default function CreateEvent() {
    const { id } = useLocalSearchParams();
    
    // EventFormScreen uses useLocalSearchParams internally, 
    // but we'll return it here to maintain the professional screen structure.
    return <EventFormScreen />;
}