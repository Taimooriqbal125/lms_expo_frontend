import { MaterialIcon } from '@/components/ui/MaterialIcon';
import ScreenLayout from '@/components/ui/Screenlayout';
import { getCourseContent } from '@/redux/common/coursecontentSlice';
import { getCourseById } from '@/redux/common/coursesSlice';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import YoutubePlayer from "react-native-youtube-iframe";
import { useDispatch, useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

/**
 * Utility to extract Video ID from various YouTube URL formats
 */
const getYoutubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

export default function CourseDetails() {
    const dispatch = useDispatch();
    const router = useRouter();
    const { courseId } = useLocalSearchParams();

    // Redux State
    const { selectedCourse, loading: courseLoading } = useSelector((state) => state.courses);
    const { contents, loading: contentsLoading } = useSelector((state) => state.courseContent);

    // Local State
    const [playingVideoId, setPlayingVideoId] = useState(null);
    const [isPlayerActive, setIsPlayerActive] = useState(false);

    useEffect(() => {
        if (courseId) {
            dispatch(getCourseById(courseId));
            dispatch(getCourseContent(courseId));
        }
    }, [courseId, dispatch]);

    const isLoading = courseLoading || contentsLoading;

    if (isLoading && !selectedCourse) {
        return (
            <ScreenLayout style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </ScreenLayout>
        );
    }

    // Extract instructors from first content (as per confirmed API response)
    const instructors = contents?.[0]?.instructors || [];

    const getInitials = (firstName, lastName) => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
    };

    const handleVideoPress = () => {
        const url = "https://www.youtube.com/watch?v=Y-9067j1_2A"
        const videoId = getYoutubeId(url);
        if (videoId) {
            setPlayingVideoId(videoId);
            setIsPlayerActive(true);
        } else if (url) {
            // Fallback for non-youtube links
            Linking.openURL(url).catch(() => {
                Alert.alert("Error", "Could not open this link.");
            });
        } else {
            Alert.alert("No Video", "There is no video link available for this lesson.");
        }
    };

    // Helper to get YouTube thumbnail
    const getThumbnail = (url) => {
        const videoId = getYoutubeId(url);
        return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
    };

    return (
        <ScreenLayout contentPadding={false}>
            <View style={styles.container}>
                <View style={styles.headerRow}>
                    <Pressable onPress={() => router.back()} style={styles.backButton}>
                        <MaterialIcon name="arrow-back" size={24} color="#F8FAFC" />
                    </Pressable>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {selectedCourse?.title || "Course Details"}
                    </Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Video Player Section */}
                    <View style={styles.videoContainer}>
                        {isPlayerActive && playingVideoId ? (
                            <YoutubePlayer
                                height={width * (9 / 16)}
                                play={true}
                                videoId={playingVideoId}
                                initialPlayerParams={{
                                    loop: false,
                                    controls: true,
                                    modestbranding: true
                                }}
                            />
                        ) : (
                            <Pressable
                                style={styles.thumbnailWrapper}
                                onPress={() => handleVideoPress(contents?.[0]?.youtubeUrl)}
                            >
                                <Image
                                    source={{
                                        uri: getThumbnail(contents?.[0]?.youtubeUrl) ||
                                            selectedCourse?.thumbnailUrl ||
                                            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop'
                                    }}
                                    style={styles.thumbnail}
                                />
                                <View style={styles.playOverlay}>
                                    <View style={styles.playButton}>
                                        <MaterialIcon name="play-arrow" size={40} color="#FFFFFF" />
                                    </View>
                                </View>
                            </Pressable>
                        )}
                    </View>

                    {/* Main Info */}
                    <View style={styles.infoSection}>
                        <Text style={styles.courseCode}>{selectedCourse?.code}</Text>
                        <Text style={styles.courseTitle}>{selectedCourse?.title}</Text>

                        {/* Description */}
                        <View style={styles.section}>
                            <Text style={styles.sectionHeader}>DESCRIPTION</Text>
                            <Text style={styles.descriptionText}>
                                {selectedCourse?.description || 'No description available.'}
                            </Text>
                        </View>

                        {/* Lecture Topics / Contents */}
                        {contents?.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionHeader}>COURSE CONTENT</Text>
                                {contents.map((content, index) => {
                                    const isActive = getYoutubeId(content.youtubeUrl) === playingVideoId && isPlayerActive;
                                    return (
                                        <Pressable
                                            key={content.id || index}
                                            style={[styles.topicItem, isActive && styles.activeTopicItem]}
                                            onPress={() => handleVideoPress(content.youtubeUrl)}
                                        >
                                            <View style={[styles.topicNumberContainer, isActive && styles.activeTopicNumberContainer]}>
                                                <Text style={[styles.topicNumber, isActive && styles.activeTopicNumber]}>
                                                    {index + 1}
                                                </Text>
                                            </View>
                                            <View style={styles.topicInfo}>
                                                <Text style={[styles.topicTitle, isActive && styles.activeTopicTitle]}>{content.title}</Text>
                                                <Text style={styles.topicDesc} numberOfLines={1}>{content.description}</Text>
                                            </View>
                                            <MaterialIcon
                                                name={isActive ? "play-circle-filled" : "play-circle-outline"}
                                                size={20}
                                                color={isActive ? "#3B82F6" : "#0659cdff"}
                                            />
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}

                        {/* Instructors */}
                        {instructors?.length > 0 && (
                            <View style={styles.section}>
                                <Text style={styles.sectionHeader}>INSTRUCTORS</Text>
                                {instructors.map((instructor, index) => (
                                    <View key={instructor.id || index} style={styles.instructorCard}>
                                        <View style={styles.instructorAvatar}>
                                            {instructor.profileImageUrl ? (
                                                <Image source={{ uri: instructor.profileImageUrl }} style={styles.avatarImg} />
                                            ) : (
                                                <Text style={styles.avatarText}>
                                                    {getInitials(instructor.firstName, instructor.lastName)}
                                                </Text>
                                            )}
                                        </View>
                                        <View style={styles.instructorInfo}>
                                            <Text style={styles.instructorName}>
                                                {instructor.firstName} {instructor.lastName}
                                            </Text>
                                            <Text style={styles.instructorEmail}>{instructor.email}</Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </ScrollView>
            </View>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#0F172A',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#F8FAFC',
        flex: 1,
        textAlign: 'center',
    },
    videoContainer: {
        width: '100%',
        aspectRatio: 16 / 9,
        backgroundColor: '#000',
        position: 'relative',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
        opacity: 0.6,
    },
    playOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(59, 130, 246, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoSection: {
        padding: 24,
    },
    courseCode: {
        fontSize: 12,
        fontWeight: '800',
        color: '#3B82F6',
        letterSpacing: 1.5,
        marginBottom: 4,
    },
    courseTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: '#F8FAFC',
        lineHeight: 32,
        marginBottom: 24,
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        fontSize: 12,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 1,
        marginBottom: 16,
    },
    descriptionText: {
        fontSize: 15,
        color: '#94A3B8',
        lineHeight: 24,
    },
    topicItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 12,
        borderRadius: 12,
        marginBottom: 12,
    },
    topicNumberContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#0F172A',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    topicNumber: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
    },
    topicInfo: {
        flex: 1,
        marginRight: 8,
    },
    topicTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    topicDesc: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 2,
    },
    instructorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderRadius: 16,
        marginBottom: 12,
    },
    instructorAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        overflow: 'hidden',
    },
    avatarImg: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    instructorInfo: {
        flex: 1,
    },
    instructorName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    instructorEmail: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    },
    activeTopicItem: {
        backgroundColor: '#0F172A',
        borderColor: '#3B82F6',
        borderWidth: 1,
    },
    activeTopicNumberContainer: {
        backgroundColor: '#3B82F6',
    },
    activeTopicNumber: {
        color: '#FFFFFF',
    },
    activeTopicTitle: {
        color: '#3B82F6',
    },
});