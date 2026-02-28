import { StyleSheet, Text, View,Pressable} from 'react-native'
import React from 'react'
import { Ionicons } from '@expo/vector-icons'

export default function Header({title,subtitle,onPress}) {
    return (
    <View style={styles.header}>
          <View>
            <Text style={styles.portalText}>{title}</Text>
            <Text style={styles.dashboardTitle}>{subtitle}</Text>
          </View>
          <Pressable
            style={styles.logoutBtn}
            onPress={onPress}
          >
            <Ionicons name="log-out-outline" size={24} color="red" />
          </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
   portalText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
dashboardTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#F8FAFC',
    marginTop: -4,
  },
    logoutBtn: {
    backgroundColor: '#1E293B',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
})