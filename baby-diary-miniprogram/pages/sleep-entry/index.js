const storage = require('../../utils/storage')

Page({
  data: {
    mode: 'quick',
    sleepStarted: false,
    sleepEnded: false,
    startTime: null,
    startDate: '',
    startTimeStr: '',
    endDate: '',
    endTime: '',
    note: '',
    sleepDuration: '0小时0分钟',
    editId: null,
    displayStartDate: '',
    displayEndDate: '',
    formattedStartTime: '',
    displayDate: '',
    displayWeekday: '',
    displayDuration: '0小时0分钟',
    displaySubtitle: '今晚会睡个好觉吗 🌙'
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
      displayDate: this.formatFullDisplayDate(today),
      displayWeekday: this.getWeekday(today)
    })

    this.loadLastSleepRecord()
    this.resumeSleepTimer()

    if (options.editId) {
      this.loadRecordForEdit(options.editId)
    }
  },

  onShow() {
    if (this.data.sleepStarted) {
      this.updateDuration()
    }
  },

  loadLastSleepRecord() {
    const records = storage.getRecords().filter(r => r.type === 'sleep').sort((a, b) => b.timestamp - a.timestamp)

    if (records.length > 0) {
      const lastRecord = records[0]
      const detail = lastRecord.detail || {}
      if (detail.minutes) {
        const hours = Math.floor(detail.minutes / 60)
        const minutes = detail.minutes % 60
        let durationText = ''
        if (hours > 0 && minutes > 0) {
          durationText = `${hours}小时${minutes}分钟`
        } else if (hours > 0) {
          durationText = `${hours}小时`
        } else {
          durationText = `${minutes}分钟`
        }
        this.setData({
          displayDuration: durationText,
          displaySubtitle: '昨晚睡得不错'
        })
      }
    }
  },

  resumeSleepTimer() {
    const sleepTimer = storage.getSleepTimer()
    if (sleepTimer && sleepTimer.startTime) {
      this.setData({
        sleepStarted: true,
        startTime: new Date(sleepTimer.startTime),
        formattedStartTime: this.formatTime(new Date(sleepTimer.startTime))
      })
      this.startDurationTimer()
    }
  },

  saveSleepTimerState() {
    if (this.data.sleepStarted && this.data.startTime) {
      storage.saveSleepTimer(this.data.startTime.getTime())
    } else {
      storage.clearSleepTimer()
    }
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ mode })
  },

  startSleep() {
    const now = new Date()
    const startTimeStr = this.formatTime(now)

    this.setData({
      sleepStarted: true,
      startTime: now,
      formattedStartTime: startTimeStr,
      sleepDuration: '0小时0分钟'
    })

    this.saveSleepTimerState()
    this.startDurationTimer()
  },

  endSleep() {
    this.stopDurationTimer()
    storage.clearSleepTimer()
    this.setData({
      sleepStarted: false,
      sleepEnded: true
    })
  },

  quickSaveRecord() {
    if (!this.data.startTime) {
      wx.showToast({
        title: '请先记录睡眠时间',
        icon: 'none'
      })
      return
    }
    
    let start = this.data.startTime
    let end = new Date()
    
    if (this.data.sleepEnded) {
      end = new Date(this.data.startTime.getTime() + this.getDurationMs())
    }
    
    const diffMs = end - start
    
    if (diffMs <= 0) {
      wx.showToast({
        title: '结束时间需晚于开始时间',
        icon: 'none'
      })
      return
    }

    const minutes = Math.round(diffMs / 60000)
    const recordData = {
      type: 'sleep',
      date: storage.formatDate(start),
      timestamp: start.getTime(),
      detail: {
        startAt: start.getTime(),
        endAt: end.getTime(),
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
      title: '已保存',
      icon: 'success'
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 500)
  },

  getDurationMs() {
    const duration = this.data.sleepDuration
    const hours = parseInt(duration.match(/(\d+)小时/)?.[1] || '0')
    const minutes = parseInt(duration.match(/(\d+)分钟/)?.[1] || '0')
    return (hours * 60 + minutes) * 60000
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
    this.setData({ sleepDuration: duration })
  },

  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value })
    this.calculateDuration()
  },

  onStartTimeChange(e) {
    this.setData({ startTime: e.detail.value })
    this.calculateDuration()
  },

  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value })
    this.calculateDuration()
  },

  onEndTimeChange(e) {
    this.setData({ endTime: e.detail.value })
    this.calculateDuration()
  },

  calculateDuration() {
    const { startDate, startTime, endDate, endTime } = this.data

    if (!startDate || !startTime || !endDate || !endTime) {
      this.setData({ sleepDuration: '0小时0分钟' })
      return
    }

    const start = new Date(`${startDate}T${startTime}`)
    const end = new Date(`${endDate}T${endTime}`)
    const diffMs = end - start

    if (diffMs <= 0) {
      this.setData({ sleepDuration: '0小时0分钟' })
      return
    }

    this.setData({ sleepDuration: this.formatDuration(diffMs) })
  },

  onNoteChange(e) {
    this.setData({ note: e.detail.value })
  },

  saveRecord() {
    let start, end

    if (this.data.mode === 'quick') {
      if (this.data.sleepStarted) {
        start = this.data.startTime
        end = new Date()
      } else {
        wx.showToast({
          title: '请点击开始睡觉',
          icon: 'none'
        })
        return
      }
    } else {
      if (!this.data.startDate || !this.data.startTime || !this.data.endDate || !this.data.endTime) {
        wx.showToast({
          title: '请填写完整时间',
          icon: 'none'
        })
        return
      }

      start = new Date(`${this.data.startDate}T${this.data.startTime}`)
      end = new Date(`${this.data.endDate}T${this.data.endTime}`)
    }

    const diffMs = end - start
    if (diffMs <= 0) {
      wx.showToast({
        title: '结束时间需晚于开始时间',
        icon: 'none'
      })
      return
    }

    const minutes = Math.round(diffMs / 60000)
    const recordData = {
      type: 'sleep',
      date: storage.formatDate(start),
      timestamp: start.getTime(),
      detail: {
        startAt: start.getTime(),
        endAt: end.getTime(),
        minutes
      },
      note: this.data.note
    }

    if (this.data.editId) {
      storage.updateRecord(this.data.editId, recordData)
    } else {
      storage.saveRecord(recordData)
    }

    storage.clearSleepTimer()

    wx.showToast({
      title: '已保存',
      icon: 'success'
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 500)
  },

  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  },

  formatDisplayDate(dateStr) {
    return dateStr
  },

  formatFullDisplayDate(dateStr) {
    return dateStr
  },

  getWeekday(dateStr) {
    const [year, month, day] = dateStr.split('-')
    const date = new Date(year, month - 1, day)
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return weekdays[date.getDay()]
  },

  formatDuration(diffMs) {
    const totalMinutes = Math.max(1, Math.floor(diffMs / 60000))
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    if (hours > 0 && minutes > 0) {
      return `${hours}小时${minutes}分钟`
    } else if (hours > 0) {
      return `${hours}小时`
    } else {
      return `${minutes}分钟`
    }
  },

  loadRecordForEdit(editId) {
    const records = storage.getRecords()
    const record = records.find(r => r.id === editId)

    if (!record) {
      wx.showToast({
        title: '记录不存在',
        icon: 'none'
      })
      setTimeout(() => wx.navigateBack(), 500)
      return
    }

    const detail = record.detail || {}
    const start = detail.startAt ? new Date(detail.startAt) : new Date()
    const end = detail.endAt ? new Date(detail.endAt) : new Date()

    const startDate = storage.formatDate(start)
    const startTime = this.formatTime(start)
    const endDate = storage.formatDate(end)
    const endTime = this.formatTime(end)

    this.setData({
      mode: 'manual',
      editId,
      startDate,
      startTime,
      endDate,
      endTime,
      note: record.note || '',
      sleepDuration: this.formatDuration(detail.endAt - detail.startAt)
    })

    wx.setNavigationBarTitle({
      title: '编辑睡觉记录'
    })
  },

  onUnload() {
    this.saveSleepTimerState()
  }
})
