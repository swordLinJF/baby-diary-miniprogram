const { QUICK_TYPES, TYPE_MAP } = require("../../utils/constants")
const storage = require("../../utils/storage")

Page({
  data: {
    profile: {},
    ageText: "",
    babyStats: "7.5kg · 68cm",
    quickActions: [],
    todayRecords: [],
    summary: {},
    displayDate: "",
    sparkBars: [10, 18, 14, 22, 16, 30, 24],
    navSpacerHeight: 132
  },

  onLoad() {
    this.updateNavSpacerHeight()
  },

  onShow() {
    this.refreshPage()
  },

  updateNavSpacerHeight() {
    // 使用微信默认导航栏，只需要留一点点顶部间距
    this.setData({
      navSpacerHeight: 0
    })
  },

  refreshPage() {
    const profile = storage.getProfile()
    const records = storage.getRecords()
    const today = storage.getTodayText()
    const todayRecords = this.decorateRecords(records.filter((record) => record.date === today))
    const summary = this.buildSummary(todayRecords)
    const displayDate = this.getDisplayDate()

    const quickTypes = ['milk', 'solid', 'sleep', 'poop', 'temperature', 'bath']

    this.setData({
      profile,
      ageText: storage.getAgeText(profile.birthday),
      quickActions: quickTypes.map((type) => TYPE_MAP[type]),
      todayRecords,
      summary,
      displayDate: this.getDisplayDate(),
      dayOfWeek: this.getDayOfWeek()
    })
  },

  getDisplayDate() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    const day = now.getDate()
    return `${year}年${month}月${day}日`
  },

  getDayOfWeek() {
    const now = new Date()
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    return weekdays[now.getDay()]
  },

  decorateRecords(records) {
    return records
      .slice()
      .sort((a, b) => b.timestamp - a.timestamp)
      .map((record) => {
        const type = TYPE_MAP[record.type] || {}
        return {
          ...record,
          typeName: type.name || "记录",
          iconPath: type.iconPath || "/assets/icons/note.png",
          color: type.color || "#FF6FA3",
          bg: type.bg || "#FFF2F6",
          timeText: storage.formatTime(record.timestamp),
          title: this.getRecordTitle(record),
          extra: this.getRecordExtra(record)
        }
      })
  },

  buildSummary(records) {
    const milkRecords = records.filter((item) => item.type === "milk")
    const milkTotal = milkRecords.reduce((sum, item) => sum + Number(item.detail.amount || 0), 0)
    const waterTotal = records
      .filter((item) => item.type === "water")
      .reduce((sum, item) => sum + Number(item.detail.amount || 0), 0)
    const sleepMinutes = records
      .filter((item) => item.type === "sleep")
      .reduce((sum, item) => sum + Number(item.detail.minutes || 0), 0)
    const latestTempRecord = records.find((item) => item.type === "temperature")
    const latestTempValue = latestTempRecord ? Number(latestTempRecord.detail.temperature || 0) : 0
    const lastMilk = milkRecords[0]
    const solidCount = records.filter((item) => item.type === "solid").length

    return {
      recordCount: records.length,
      milkCount: milkRecords.length,
      milkTotal,
      waterTotal,
      sleepMinutes,
      sleepTotal: storage.minutesText(sleepMinutes),
      sleepHours: (sleepMinutes / 60).toFixed(1),
      poopCount: records.filter((item) => item.type === "poop" || item.type === "diaper").length,
      bathCount: records.filter((item) => item.type === "bath").length,
      solidCount,
      latestTemp: latestTempRecord ? `${latestTempRecord.detail.temperature}℃` : "--℃",
      latestTempValue,
      tempState: latestTempRecord ? (latestTempValue >= 37.3 ? "体温偏高" : "体温正常") : "体温未记",
      milkGap: lastMilk ? this.getGapText(lastMilk.timestamp) : "3h"
    }
  },

  getGapText(timestamp) {
    const minutes = Math.max(1, Math.floor((Date.now() - timestamp) / 60000))
    if (minutes < 60) return `${minutes}m`
    const hour = Math.floor(minutes / 60)
    const minute = minutes % 60
    return minute ? `${hour}h${minute}m` : `${hour}h`
  },

  getRecordTitle(record) {
    const detail = record.detail || {}
    if (record.type === "milk") {
      if (detail.milkType === "母乳") {
        const leftDuration = detail.leftDuration || 0
        const rightDuration = detail.rightDuration || 0
        const totalDuration = leftDuration + rightDuration
        return totalDuration > 0 ? `${totalDuration}分钟` : "母乳喂养"
      }
      return `${detail.amount || 0}ml`
    }
    if (record.type === "solid") return `${detail.food || "辅食"} ${detail.amount || ""}`
    if (record.type === "sleep") return storage.minutesText(Number(detail.minutes || 0))
    if (record.type === "temperature") return `${detail.temperature || "--"}℃`
    if (record.type === "bath") return detail.minutes ? `${detail.minutes} 分钟` : "已洗澡"
    if (record.type === "poop") return `${detail.poopShape || "正常"}`
    if (record.type === "diaper") return `${detail.diaperStatus || "已更换"}`
    if (record.type === "water") return `${detail.amount || 0}ml`
    if (record.type === "supplement") return `${detail.name || "补剂"} ${detail.amount || ""}`
    return "已记录"
  },

  getRecordExtra(record) {
    const detail = record.detail || {}
    if (record.type === "milk") {
      let extra = detail.milkType || "母乳"
      if (detail.milkType === "母乳" && detail.breastSide) {
        extra += ` · ${detail.breastSide === 'left' ? '左边' : detail.breastSide === 'right' ? '右边' : '双侧'}`
      }
      return extra
    }
    if (record.type === "sleep" && detail.startAt && detail.endAt) {
      return `${storage.formatTime(detail.startAt)} - ${storage.formatTime(detail.endAt)}`
    }
    if (record.type === "poop") return detail.poopColor ? `${detail.poopColor}，${record.note || ""}` : record.note
    return record.note || ""
  },

  tapQuick(event) {
    const type = event.currentTarget.dataset.type
    this.goEntry(type)
  },

  showMoreTypes() {
    wx.showActionSheet({
      itemList: ["营养补剂", "换尿布"],
      success: (res) => {
        if (res.tapIndex === 0) this.goEntry("supplement")
        if (res.tapIndex === 1) this.goEntry("diaper")
      }
    })
  },

  goEntry(type) {
    if (type === 'solid') {
      wx.navigateTo({
        url: `/pages/solid-entry/index`
      })
    } else if (type === 'bath') {
      wx.navigateTo({
        url: `/pages/bath-entry/index`
      })
    } else if (type === 'temperature') {
      wx.navigateTo({
        url: `/pages/temperature-entry/index`
      })
    } else if (type === 'sleep') {
      wx.navigateTo({
        url: `/pages/sleep-entry/index`
      })
    } else if (type === 'poop') {
      wx.navigateTo({
        url: `/pages/poop-entry/index`
      })
    } else {
      wx.navigateTo({
        url: `/pages/entry/index?type=${type}`
      })
    }
  },

  goRecords() {
    wx.switchTab({
      url: "/pages/records/index"
    })
  },

  goStats() {
    wx.switchTab({
      url: "/pages/stats/index"
    })
  },

  goSettings() {
    wx.switchTab({
      url: "/pages/settings/index"
    })
  },

  switchBaby() {
    wx.showToast({
      title: "当前为本地单宝宝模式",
      icon: "none"
    })
  },

  editRecord(event) {
    const id = event.currentTarget.dataset.id;
    const record = this.data.todayRecords.find(r => r.id === id);
    if (record && record.type === 'solid') {
      wx.navigateTo({
        url: `/pages/solid-entry/index?editId=${id}`
      });
    } else if (record && record.type === 'bath') {
      wx.navigateTo({
        url: `/pages/bath-entry/index?editId=${id}`
      });
    } else if (record && record.type === 'temperature') {
      wx.navigateTo({
        url: `/pages/temperature-entry/index?editId=${id}`
      });
    } else if (record && record.type === 'sleep') {
      wx.navigateTo({
        url: `/pages/sleep-entry/index?editId=${id}`
      });
    } else if (record && record.type === 'poop') {
      wx.navigateTo({
        url: `/pages/poop-entry/index?editId=${id}`
      });
    } else {
      wx.navigateTo({
        url: `/pages/entry/index?editId=${id}`
      });
    }
  }
})
