const storage = require("../../utils/storage")

Page({
  data: {
    form: {
      type: "solid",
      food: "",
      appetite: "吃光",
      date: "",
      time: "",
      note: ""
    },
    displayDate: "",
    displayDateOnly: "",
    displayWeekday: "",
    todayCount: 0,
    editId: null
  },

  onLoad(options) {
    const now = new Date()
    const dateStr = storage.formatDate(now)
    const timeStr = this.formatTime(now)

    this.setData({
      "form.date": dateStr,
      "form.time": timeStr,
      displayDate: this.formatDisplayDate(dateStr),
      displayDateOnly: this.formatDisplayDateOnly(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount: this.getTodaySolidCount(dateStr)
    })

    if (options.editId) {
      this.loadRecordForEdit(options.editId)
    }
  },

  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, "0")
    const minutes = date.getMinutes().toString().padStart(2, "0")
    return `${hours}:${minutes}`
  },

  formatDisplayDate(dateStr) {
    return dateStr
  },

  formatDisplayDateOnly(dateStr) {
    return dateStr
  },

  getWeekday(dateStr) {
    const [year, month, day] = dateStr.split("-")
    const date = new Date(year, month - 1, day)
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
    return weekdays[date.getDay()]
  },

  getTodaySolidCount(dateStr) {
    const records = storage.getRecords()
    return records.filter(r => r.type === "solid" && r.date === dateStr).length
  },

  onDateChange(e) {
    const selectedDate = e.detail.value
    const now = new Date()
    const today = storage.formatDate(now)
    
    if (selectedDate > today) {
      wx.showToast({
        title: '不能选择未来日期',
        icon: 'none'
      })
      return
    }
    
    const todayCount = this.getTodaySolidCount(selectedDate)
    this.setData({
      "form.date": selectedDate,
      displayDate: this.formatDisplayDate(selectedDate),
      displayDateOnly: this.formatDisplayDateOnly(selectedDate),
      displayWeekday: this.getWeekday(selectedDate),
      todayCount
    })
  },

  onTimeChange(e) {
    const selectedTime = e.detail.value
    const now = new Date()
    const today = storage.formatDate(now)
    
    if (this.data.form.date === today) {
      const [hours, minutes] = selectedTime.split(':').map(Number)
      const nowHours = now.getHours()
      const nowMinutes = now.getMinutes()
      
      if (hours > nowHours || (hours === nowHours && minutes > nowMinutes)) {
        wx.showToast({
          title: '不能选择未来时间',
          icon: 'none'
        })
        return
      }
    }
    
    this.setData({
      "form.time": selectedTime
    })
  },

  onFoodChange(e) {
    this.setData({
      "form.food": e.detail.value
    })
  },

  selectAppetite(e) {
    this.setData({
      "form.appetite": e.currentTarget.dataset.type
    })
  },

  onNoteChange(e) {
    this.setData({
      "form.note": e.detail.value
    })
  },

  saveRecord() {
    const now = new Date()
    const [year, month, day] = this.data.form.date.split("-")
    const [hours, minutes] = this.data.form.time.split(":")
    const recordDate = new Date(year, month - 1, day, hours, minutes)
    
    if (recordDate > now) {
      wx.showToast({
        title: '不能保存未来时间的记录',
        icon: 'none'
      })
      return
    }

    const recordData = {
      type: this.data.form.type,
      date: this.data.form.date,
      timestamp: recordDate.getTime(),
      detail: {
        food: this.data.form.food,
        appetite: this.data.form.appetite
      },
      note: this.data.form.note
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
    setTimeout(() => wx.navigateBack(), 500)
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
    const recordDate = new Date(record.timestamp)
    const dateStr = storage.formatDate(recordDate)
    const timeStr = this.formatTime(recordDate)
    const todayCount = this.getTodaySolidCount(dateStr)

    this.setData({
      editId,
      form: {
        type: record.type,
        food: detail.food || "",
        appetite: detail.appetite || "吃光",
        date: dateStr,
        time: timeStr,
        note: record.note || ""
      },
      displayDate: this.formatDisplayDate(dateStr),
      displayDateOnly: this.formatDisplayDateOnly(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount
    })

    wx.setNavigationBarTitle({
      title: "编辑辅食记录"
    })
  }
})