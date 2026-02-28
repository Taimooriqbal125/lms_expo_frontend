// CourseCard.tsx
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


const CourseCard = ({
    code,
    credits,
    title,
    description,
    department,
    academicTerm,
    students = [],
    thumbnailUri,
    onCoursePress,
    onEnrollPress,
    dark = false,
    enrollText = "+ Enroll",
    isEnrolled = false,
}) => {
    const getInitials = (firstName, lastName) => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
    };

    const maxAvatars = 3;
    // The API returns students as a flat array of user objects
    const displayedStudents = students.slice(0, maxAvatars);
    const extraCount = students.length - maxAvatars;

    return (
        <Pressable  style={[styles.card, dark && styles.darkCard]}>
            {/* Top Row: Code + Credits + Thumbnail */}
            <View style={styles.headerRow}>
                <View style={styles.badgeContainer}>
                    <Text style={[styles.code, dark && styles.darkCode]}>{code}</Text>
                    {department?.code && (
                        <Text style={[styles.deptBadge, dark && styles.darkDeptBadge]}>{department.code}</Text>
                    )}
                    <Text style={[styles.credits, dark && styles.darkCredits]}>{credits} Credits</Text>
                </View>
                {thumbnailUri && (
                    <View style={styles.thumbnailContainer}>
                        <Image source={{ uri: thumbnailUri }} style={styles.thumbnail} resizeMode="cover" />
                    </View>
                )}
            </View>

            {/* Academic Term */}
            {academicTerm?.name && (
                <Text style={[styles.termText, dark && styles.darkTermText]}>
                    {academicTerm.name}
                </Text>
            )}

            {/* Title */}
            <Text style={[styles.title, dark && styles.darkTitle]} numberOfLines={2}>
                {title}
            </Text>

            {/* Description */}
            <Text style={[styles.description, dark && styles.darkDescription]} numberOfLines={2}>
                {description}
            </Text>

            {/* Student Avatars + Enroll Button */}
            
            <View style={styles.footerRow}>
                <View style={styles.avatars}>
                    {displayedStudents.map((user, idx) => (
                        <View key={user.id || idx} style={[styles.avatar, dark && styles.darkAvatar]}>
                            {user.profileImageUrl ? (
                                <Image source={{ uri: user.profileImageUrl }} style={styles.avatarImage} />
                            ) : (
                                <Text style={[styles.avatarText, dark && styles.darkAvatarText]}>
                                    {getInitials(user.firstName, user.lastName)}
                                </Text>
                            )}
                        </View>
                    ))}
                    {extraCount > 0 && (
                        <View style={[styles.avatar, styles.avatarMore, dark && styles.darkAvatarMore]}>
                            <Text style={[styles.avatarText, dark && styles.darkAvatarText]}>+{extraCount}</Text>
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={[
                        styles.enrollButton,
                        isEnrolled && styles.enrolledButton,
                        isEnrolled && dark && styles.darkEnrolledButton
                    ]}
                    onPress={onCoursePress}
                    disabled={isEnrolled}
                    activeOpacity={0.8}
                >
                    <Text style={styles.enrollText}>{enrollText}</Text>
                </TouchableOpacity>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    badgeContainer: {
        flexDirection: 'row',
        gap: 6,
    },
    code: {
        fontSize: 12,
        fontWeight: '700',
        color: '#007AFF',
        backgroundColor: '#E6F0FF',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    credits: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
    },
    deptBadge: {
        fontSize: 10,
        fontWeight: '700',
        color: '#8B5CF6',
        backgroundColor: '#F5F3FF',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
    },
    thumbnailContainer: {
        width: 60,
        height: 40,
        borderRadius: 6,
        overflow: 'hidden',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    termText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '600',
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 6,
    },
    description: {
        fontSize: 13,
        color: '#666',
        lineHeight: 20,
        marginBottom: 16,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    avatars: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#E6F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: -8, // Stacking effect
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 14,
    },
    avatarMore: {
        backgroundColor: '#F0F0F0',
        marginLeft: -8,
    },
    avatarText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#007AFF',
    },
    enrollButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        minWidth: 90,
        alignItems: 'center',
    },
    enrollText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    // Dark Theme Styles
    darkCard: {
        backgroundColor: '#1E293B',
        borderColor: '#334155',
        borderWidth: 1,
    },
    darkCode: {
        backgroundColor: '#0F172A',
        color: '#3B82F6',
    },
    darkDeptBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        color: '#A78BFA',
    },
    darkCredits: {
        color: '#94A3B8',
    },
    darkTermText: {
        color: '#64748B',
    },
    darkTitle: {
        color: '#F8FAFC',
    },
    darkDescription: {
        color: '#94A3B8',
    },
    darkAvatar: {
        backgroundColor: '#0F172A',
        borderColor: '#1E293B',
        borderWidth: 2,
    },
    darkAvatarMore: {
        backgroundColor: '#334155',
    },
    darkAvatarText: {
        color: '#3B82F6',
    },
    enrolledButton: {
        backgroundColor: '#10B981', // Green color for enrolled
    },
    darkEnrolledButton: {
        backgroundColor: '#065F46', // Darker green for dark mode
        borderColor: '#065F46',
    },
});

export default CourseCard;