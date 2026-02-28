import Header from '@/components/ui/Header';
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import {
    createEvent,
    getAllEvents,
    getAllSocieties,
    updateEvent
} from "@/redux/common/societySlice";
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function EventFormScreen() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const isEditMode = !!id;

    const { societies, events, loading: saving } = useSelector((state) => state.society);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [eventDate, setEventDate] = useState(new Date());
    const [eventTime, setEventTime] = useState(new Date());
    const [selectedSociety, setSelectedSociety] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    useEffect(() => {
        dispatch(getAllSocieties());
        dispatch(getAllEvents());
    }, [dispatch]);

    // Pre-populate data in Edit Mode
    useEffect(() => {
        if (isEditMode && events.length > 0) {
            const event = events.find(e => e.id.toString() === id.toString());
            if (event) {
                setTitle(event.title || "");
                setDescription(event.description || "");

                // Parse date and time
                if (event.eventDate) {
                    setEventDate(new Date(event.eventDate));
                }
                if (event.eventTime) {
                    const [hours, minutes] = event.eventTime.split(':');
                    const timeDate = new Date();
                    timeDate.setHours(parseInt(hours), parseInt(minutes));
                    setEventTime(timeDate);
                }

                // Match the society from societies list
                if (societies.length > 0 && event.societyId) {
                    const society = societies.find(s => s.id === event.societyId);
                    if (society) {
                        setSelectedSociety(society);
                    }
                }

                // Set existing poster if available
                if (event.bannerUrl && !selectedImage) {
                    setSelectedImage({ uri: event.bannerUrl });
                }
            }
        }
    }, [isEditMode, id, events, societies]);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            showToast.error('Permission Denied', 'Sorry, we need camera roll permissions!');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.8,
        });

        if (!result.canceled) {
            setSelectedImage(result.assets[0]);
        }
    };

    const handleSaveEvent = async () => {
        if (!title || !description || !selectedSociety) {
            showToast.error('Validation Error', 'Please fill in all required fields');
            return;
        }

        let payload;

        // Format date and time
        const formattedDate = eventDate.toISOString().split('T')[0]; // YYYY-MM-DD
        const formattedTime = `${eventTime.getHours().toString().padStart(2, '0')}:${eventTime.getMinutes().toString().padStart(2, '0')}`; // HH:MM

        // Check if we need to upload an image
        if (selectedImage && selectedImage.uri && !selectedImage.uri.startsWith('http')) {
            const formData = new FormData();
            formData.append("societyId", String(selectedSociety.id));
            formData.append("title", title);
            formData.append("description", description);
            formData.append("eventDate", formattedDate);
            formData.append("eventTime", formattedTime);

            // Local image file selected
            const uri = selectedImage.uri;
            const filename = uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image`;

            formData.append('posterUrl', {
                uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
                name: filename,
                type: type,
            });
            payload = formData;
        } else {
            // No new image, send JSON
            payload = {
                societyId: selectedSociety.id,
                title: title,
                description: description,
                eventDate: formattedDate,
                eventTime: formattedTime,
            };
        }

        try {
            if (isEditMode) {
                await dispatch(updateEvent({ eventId: id, eventData: payload })).unwrap();
                showToast.success('Success', 'Event updated successfully!');
            } else {
                await dispatch(createEvent(payload)).unwrap();
                showToast.success('Success', 'Event created successfully!');
            }

            dispatch(getAllEvents());
            router.back();
        } catch (err) {
            console.error("Event save flow error:", err);
            showToast.error('Error', err || 'Failed to save event');
        }
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setEventDate(selectedDate);
        }
    };

    const onTimeChange = (event, selectedTime) => {
        setShowTimePicker(false);
        if (selectedTime) {
            setEventTime(selectedTime);
        }
    };

    const filteredSocieties = (societies || []).filter(society => {
        const name = society.name?.toLowerCase() || "";
        const query = searchQuery?.toLowerCase() || "";
        return name.includes(query);
    });

    const renderSocietyItem = ({ item }) => (
        <Pressable
            style={styles.societyItem}
            onPress={() => {
                setSelectedSociety(item);
                setIsModalVisible(false);
            }}
        >
            {item.logoUrl ? (
                <Image source={{ uri: item.logoUrl }} style={styles.societyLogo} />
            ) : (
                <View style={styles.societyLogoPlaceholder}>
                    <MaterialIcon name="groups" size={24} color="#F8FAFC" />
                </View>
            )}
            <View style={styles.societyInfo}>
                <Text style={styles.societyName}>{item.name}</Text>
                <Text style={styles.societyDescription} numberOfLines={1}>
                    {item.description || 'No description'}
                </Text>
            </View>
            {selectedSociety?.id === item.id && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    return (
        <ScreenLayout contentPadding={false}>
            <Header title={isEditMode ? "Edit Event" : "Create Event"} />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Poster Selection UI */}
                <View style={styles.imageSelectionContainer}>
                    <TouchableOpacity
                        onPress={pickImage}
                        style={styles.imagePicker}
                    >
                        {selectedImage ? (
                            <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <MaterialIcon name="add-a-photo" size={32} color="#94A3B8" />
                                <Text style={styles.imagePlaceholderText}>Add Event Poster</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    {selectedImage && (
                        <TouchableOpacity
                            style={styles.removeImageButton}
                            onPress={() => setSelectedImage(null)}
                        >
                            <MaterialIcon name="cancel" size={24} color="#EF4444" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Event Title Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Event Title</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Tech Fest 2024"
                            placeholderTextColor="#94A3B8"
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>
                </View>

                {/* Description Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Description</Text>
                    <View style={[styles.inputContainer, styles.textAreaContainer]}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="What is this event about?"
                            placeholderTextColor="#94A3B8"
                            value={description}
                            onChangeText={setDescription}
                            multiline={true}
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* Society Selection */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Society</Text>
                    <Pressable
                        style={styles.societyContainer}
                        onPress={() => setIsModalVisible(true)}
                    >
                        <MaterialIcon name="search" size={20} color="#94A3B8" />
                        <Text style={[styles.societyPlaceholder, selectedSociety && styles.selectedSocietyText]}>
                            {selectedSociety ? selectedSociety.name : "Select a society..."}
                        </Text>
                        {selectedSociety?.logoUrl ? (
                            <Image source={{ uri: selectedSociety.logoUrl }} style={styles.societyLogoSmall} />
                        ) : (
                            <View style={styles.societyLogoPlaceholderSmall}>
                                <MaterialIcon name="groups" size={16} color="#F8FAFC" />
                            </View>
                        )}
                    </Pressable>
                    <Text style={styles.helperText}>
                        Select which society is organizing this event.
                    </Text>
                </View>

                {/* Event Date */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Event Date</Text>
                    <Pressable
                        style={styles.dateTimeContainer}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <MaterialIcon name="calendar-today" size={20} color="#94A3B8" />
                        <Text style={styles.dateTimeText}>
                            {eventDate.toLocaleDateString()}
                        </Text>
                    </Pressable>
                </View>

                {/* Event Time */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Event Time</Text>
                    <Pressable
                        style={styles.dateTimeContainer}
                        onPress={() => setShowTimePicker(true)}
                    >
                        <MaterialIcon name="access-time" size={20} color="#94A3B8" />
                        <Text style={styles.dateTimeText}>
                            {eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </Pressable>
                </View>

                {/* Info Box */}
                <View style={styles.infoBox}>
                    <MaterialIcon name="info" size={20} color="#3B82F6" />
                    <Text style={styles.infoText}>
                        Events will be visible to students in the mobile app once created.
                    </Text>
                </View>
            </ScrollView>

            {/* Bottom Buttons */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.createButton,
                        (saving || !selectedSociety || !title || !description) && styles.buttonDisabled,
                    ]}
                    onPress={handleSaveEvent}
                    disabled={saving || !selectedSociety || !title || !description}
                >
                    {saving ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name={isEditMode ? "save" : "add"} size={20} color="#fff" />
                            <Text style={styles.createButtonText}>
                                {isEditMode ? "Update Event" : "Create Event"}
                            </Text>
                        </>
                    )}
                </Pressable>

                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
            </View>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={eventDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}

            {/* Time Picker */}
            {showTimePicker && (
                <DateTimePicker
                    value={eventTime}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                />
            )}

            {/* Society Selection Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Society</Text>
                            <Pressable onPress={() => setIsModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.modalSearchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search societies"
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>

                        <FlatList
                            data={filteredSocieties}
                            renderItem={renderSocietyItem}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={styles.societyList}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No societies found</Text>
                            }
                        />
                    </View>
                </View>
            </Modal>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    imageSelectionContainer: {
        alignItems: 'center',
        marginBottom: 30,
        position: 'relative',
    },
    imagePicker: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        backgroundColor: "#1E293B",
        borderWidth: 2,
        borderColor: "#334155",
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        alignItems: 'center',
        gap: 8,
    },
    imagePlaceholderText: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: '500',
    },
    removeImageButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#0F172A',
        borderRadius: 12,
    },
    inputWrapper: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "500",
        color: "#F8FAFC",
        marginBottom: 8,
    },
    inputContainer: {
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        minHeight: 52,
        justifyContent: "center",
    },
    textAreaContainer: {
        paddingVertical: 12,
    },
    input: {
        fontSize: 16,
        color: "#F8FAFC",
    },
    textArea: {
        minHeight: 100,
    },
    societyContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        height: 52,
        gap: 12,
    },
    societyPlaceholder: {
        flex: 1,
        fontSize: 16,
        color: "#94A3B8",
    },
    selectedSocietyText: {
        color: "#F8FAFC",
    },
    societyLogoSmall: {
        width: 32,
        height: 32,
        borderRadius: 8,
    },
    societyLogoPlaceholderSmall: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: "#334155",
        justifyContent: "center",
        alignItems: "center",
    },
    dateTimeContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        height: 52,
        gap: 12,
    },
    dateTimeText: {
        flex: 1,
        fontSize: 16,
        color: "#F8FAFC",
    },
    helperText: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 8,
    },
    infoBox: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#1E3A5F",
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: "#BBF7D0",
        lineHeight: 20,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: "#0F172A",
    },
    createButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3B82F6",
        borderRadius: 12,
        height: 52,
        gap: 8,
        marginBottom: 12,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    createButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    cancelButton: {
        alignItems: "center",
        justifyContent: "center",
        height: 44,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: "500",
        color: "#94A3B8",
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#0F172A",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: "80%",
        padding: 20,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#F8FAFC",
    },
    modalSearchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        height: 52,
        marginBottom: 16,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: "#F8FAFC",
    },
    societyList: {
        paddingBottom: 20,
    },
    societyItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        gap: 12,
    },
    societyLogo: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    societyLogoPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#334155",
        justifyContent: "center",
        alignItems: "center",
    },
    societyInfo: {
        flex: 1,
    },
    societyName: {
        fontSize: 16,
        fontWeight: "500",
        color: "#F8FAFC",
    },
    societyDescription: {
        fontSize: 13,
        color: "#94A3B8",
    },
    emptyText: {
        textAlign: "center",
        color: "#94A3B8",
        marginTop: 40,
        fontSize: 16,
    },
});