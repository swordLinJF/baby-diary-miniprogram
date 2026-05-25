const DEFAULT_PROFILE = {
  babyName: "宝宝",
  gender: "未设置",
  birthday: "",
  caretaker: "妈妈"
}

const TYPES = [
  {
    type: "milk",
    name: "喂奶",
    entryName: "喂奶",
    shortName: "奶",
    iconPath: "/assets/icons/milk.png",
    color: "#FF6FA3",
    bg: "#FFF2F6",
    theme: "#FF6FA3"
  },
  {
    type: "solid",
    name: "辅食",
    entryName: "辅食",
    shortName: "食",
    iconPath: "/assets/icons/solid.png",
    color: "#FF9A5A",
    bg: "#FFF0DF",
    theme: "#FF9A5A"
  },
  {
    type: "sleep",
    name: "睡觉",
    entryName: "睡眠",
    shortName: "睡",
    iconPath: "/assets/icons/sleep.png",
    color: "#8D6FEF",
    bg: "#F2EDFF",
    theme: "#8D6FEF"
  },
  {
    type: "temperature",
    name: "体温",
    entryName: "体温",
    shortName: "温",
    iconPath: "/assets/icons/temperature.png",
    color: "#FF6F8A",
    bg: "#FFF0F3",
    theme: "#FF6F8A"
  },
  {
    type: "bath",
    name: "洗澡",
    entryName: "洗澡",
    shortName: "澡",
    iconPath: "/assets/icons/bath.png",
    color: "#5EC7E8",
    bg: "linear-gradient(135deg, #F0F7FF 0%, #E4F1FF 100%)",
    theme: "#5EC7E8"
  },
  {
    type: "poop",
    name: "便便",
    entryName: "换尿布",
    shortName: "便",
    iconPath: "/assets/icons/poop.png",
    color: "#F5A623",
    bg: "linear-gradient(135deg, #FFF2E6 0%, #FFE6D1 100%)",
    theme: "#FFB41F"
  },
  {
    type: "water",
    name: "喝水",
    entryName: "喝水",
    shortName: "水",
    iconPath: "/assets/icons/water.png",
    color: "#5AAEF6",
    bg: "#EAF6FF",
    theme: "#5AAEF6"
  },
  {
    type: "supplement",
    name: "营养补剂",
    entryName: "营养补剂",
    shortName: "补",
    iconPath: "/assets/icons/medicine.png",
    color: "#33C5C3",
    bg: "#E8FBFB",
    theme: "#33C5C3"
  },
  {
    type: "diaper",
    name: "换尿布",
    entryName: "换尿布",
    shortName: "尿",
    iconPath: "/assets/icons/poop.png",
    color: "#FFB41F",
    bg: "#FFF4D9",
    theme: "#FFB41F"
  }
]

const QUICK_TYPES = ["milk", "solid", "sleep", "poop", "temperature", "bath"]

const TYPE_MAP = TYPES.reduce((map, item) => {
  map[item.type] = item
  return map
}, {})

module.exports = {
  DEFAULT_PROFILE,
  TYPES,
  QUICK_TYPES,
  TYPE_MAP
}
