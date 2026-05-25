const storage = require("../../utils/storage")

Page({
  data: {
    mode: "quick",
    bathStarted: false,
    bathEnded: false,
    startTime: null,
    startDate: "",
    startTimeStr: "",
    endDate: "",
    endTime: "",
    note: "",
    bathDuration: "0分钟",
    currentDuration: "0分钟",
    todayDuration: "0分钟",
    todayCount: 0,
    editId: null,
    displayDate: "",
    displayWeekday: ""
  },

  onLoad(options) {
    const now = new Date()
    const today = storage.formatDate(now)
    const timeStr = this.formatTime(now)

    this.setData({
      startDate: today,
      startTime: timeStr,
      endDate: today,
      endTime: timeStr,
      displayDate: today,
      displayWeekday: this.getWeekday(now)
    })

    this.loadTodayStats()
    this.resumeBathTimer()

    if (options.editId) {
      this.loadRecordForEdit(options.editId)
    }
  },

  resumeBathTimer() {
    const bathTimer = storage.getBathTimer()
    if (bathTimer && bathTimer.startTime) {
      this.setData({
        bathStarted: true,
        startTime: new Date(bathTimer.startTime)
      })
      this.startDurationTimer()
    }
  },

  onShow() {
    if (this.data.bathStarted) {
      this.updateDuration()
    }
  },

  loadTodayStats() {
    const records = storage.getRecords()
    const today = storage.formatDate(new Date())
    let totalMinutes = 0
    let count = 0

    records.forEach(record => {
      if (record.type === "bath" && record.date === today) {
        const detail = record.detail || {}
        if (detail.minutes) {
          totalMinutes += detail.minutes
          count++
        }
      }
    })

    this.setData({
      todayCount: count,
      todayDuration: this.formatDuration(totalMinutes * 60 * 1000)
    })
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ mode })
  },

  startBath() {
    const now = new Date()

    this.setData({
      bathStarted: true,
      startTime: now
    })

    storage.saveBathTimer(now.getTime())
    this.startDurationTimer()
  },

  endBath() {
    this.stopDurationTimer()
    storage.clearBathTimer()
    this.setData({
      bathStarted: false,
      bathEnded: true
    })
  },

  startDurationTimer() {
    this.updateDuration()
    this.timer = setInterval(() => {
      this.updateDuration()
    }, 60000)
  },

  stopDurationTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },

  updateDuration() {
    if (!this.data.startTime) return

    const now = new Date()
    const diffMs = now - this.data.startTime
    const duration = this.formatDuration(diffMs)
    this.setData({ currentDuration: duration })
  },

  onStartDateChange(e) {
    const date = e.detail.value
    const dateObj = new Date(date.replace(/-/g, "/"))

    this.setData({
      startDate: date
    })
    this.calculateDuration()
  },

  onStartTimeChange(e) {
    const time = e.detail.value
    this.setData({ startTime: time })
    this.calculateDuration()
  },

  onEndDateChange(e) {
    const date = e.detail.value
    const dateObj = new Date(date.replace(/-/g, "/"))

    this.setData({
      endDate: date
    })
    this.calculateDuration()
  },

  onEndTimeChange(e) {
    this.setData({ endTime: e.detail.value })
    this.calculateDuration()
  },

  calculateDuration() {
    const { startDate, startTime, endDate, endTime } = this.data

    if (!startDate || !startTime || !endDate || !endTime) {
      this.setData({ bathDuration: "0分钟" })
      return
    }

    const start = new Date(`${startDate}T${startTime}`)
    const end = new Date(`${endDate}T${endTime}`)
    const diffMs = end - start

    if (diffMs <= 0) {
      this.setData({ bathDuration: "0分钟" })
      return
    }

    this.setData({ bathDuration: this.formatDuration(diffMs) })
  },

  onNoteChange(e) {
    this.setData({ note: e.detail.value })
  },

  saveRecord() {
    let start, end

    if (this.data.mode === "quick") {
      // 快速记录模式
      if (!this.data.bathStarted && !this.data.bathEnded) {
        wx.showToast({
          title: "请先点击开始洗澡",
          icon: "none"
        })
        return
      }
      
      if (this.data.startTime) {
        start = this.data.startTime
        
        if (this.data.bathEnded) {
          // 已结束，根据显示的时长计算结束时间
          const durationMs = this.getDurationMs()
          end = new Date(start.getTime() + durationMs)
        } else {
          // 还在进行中，使用当前时间作为结束
          end = new Date()
        }
      } else {
        wx.showToast({
          title: "请先点击开始洗澡",
          icon: "none"
        })
        return
      }
    } else {
      // 手动补录模式
      if (!this.data.startDate || !this.data.startTime || !this.data.endDate || !this.data.endTime) {
        wx.showToast({
          title: "请填写完整时间",
          icon: "none"
        })
        return
      }

      start = new Date(`${this.data.startDate}T${this.data.startTime}`)
      end = new Date(`${this.data.endDate}T${this.data.endTime}`)
    }

    const now = new Date()
    if (end > now) {
      wx.showToast({
        title: "不能选择未来时间",
        icon: "none"
      })
      return
    }

    const diffMs = end - start
    if (diffMs <= 0) {
      wx.showToast({
        title: "结束时间需晚于开始时间",
        icon: "none"
      })
      return
    }

    const minutes = Math.max(1, Math.round(diffMs / 60000))
    const recordData = {
      type: "bath",
      date: storage.formatDate(start),
      timestamp: start.getTime(),
      detail: {
        minutes
      },
      note: this.data.note
    }

    if (this.data.editId) {
      storage.updateRecord(this.data.editId, recordData)
    } else {
      storage.saveRecord(recordData)
    }

    wx.showToast({
      title: "已保存",
      icon: "success"
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 500)
  },

  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, "0")
    const minutes = date.getMinutes().toString().padStart(2, "0")
    return `${hours}:${minutes}`
  },

  getWeekday(date) {
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
    return weekdays[date.getDay()]
  },

  formatDuration(diffMs) {
    const totalMinutes = Math.max(1, Math.round(diffMs / 60000))
    return `${totalMinutes}分钟`
  },

  getDurationMs() {
    const duration = this.data.currentDuration
    const minutes = parseInt(duration.match(/(\d+)分钟/)?.[1] || '0')
    return minutes * 60000
  },

  loadRecordForEdit(editId) {
    const records = storage.getRecords()
    const record = records.find(r => r.id === editId)

    if (!record) {
      wx.showToast({
        title: "记录不存在",
        icon: "none"
      })
      setTimeout(() => wx.navigateBack(), 500)
      return
    }

    const detail = record.detail || {}
    const minutes = detail.minutes || 10
    const recordDate = new Date(record.timestamp)
    const endDate = new Date(recordDate.getTime() + minutes * 60 * 1000)

    const startDateStr = storage.formatDate(recordDate)
    const startTime = this.formatTime(recordDate)
    const endDateStr = storage.formatDate(endDate)
    const endTime = this.formatTime(endDate)

    this.setData({
      mode: "manual",
      editId,
      startDate: startDateStr,
      startTime,
      endDate: endDateStr,
      endTime,
      note: record.note || "",
      bathDuration: this.formatDuration(minutes * 60 * 1000)
    })

    wx.setNavigationBarTitle({
      title: "编辑洗澡记录"
    })
  },

  onUnload() {
    if (this.data.bathStarted && this.data.startTime) {
      storage.saveBathTimer(this.data.startTime.getTime())
    }
    this.stopDurationTimer()
  }
})
