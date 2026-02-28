import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export function MaterialIcon({ name, size = 24, color = "#000", style }) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />;
}



export default MaterialIcons;