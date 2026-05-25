const storage = require("../../utils/storage")

Page({
  data: {
    form: {
      type: "temperature",
      temperature: "36.8",
      position: "腋下",
      date: "",
      time: "",
      note: ""
    },
    displayDate: "",
    displayWeekday: "",
    temperatureRange: [],
    pickerValue: [18], // 36.8 对应的下标就是 18！
    editId: null
  },

  onLoad(options) {
    const now = new Date()
    const dateStr = storage.formatDate(now)
    const timeStr = this.formatTime(now)

    // 先生成温度列表，再处理编辑！顺序必须这样！
    this.generateTemperatureRange()

    this.setData({
      "form.date": dateStr,
      "form.time": timeStr,
      displayDate: dateStr,
      displayWeekday: this.getWeekday(now)
    })

    // 必须等温度数组生成完，再加载编辑数据
    setTimeout(() => {
      if (options.editId) {
        this.loadRecordForEdit(options.editId)
      }
    }, 10)
  },

  generateTemperatureRange() {
    const range = []
    for (let i = 0; i <= 70; i++) {
      const temp = (35.0 + i * 0.1).toFixed(1)
      range.push(temp)
    }
  
    // 核心：先赋值数组，延迟 10ms 再赋值默认值，强制刷新 picker
    this.setData({
      temperatureRange: range
    })
  
    // 这里是关键！必须延迟设置 pickerValue，小程序才能渲染出来
    setTimeout(() => {
      this.setData({
        pickerValue: [18],       // 36.8 固定下标
        "form.temperature": "36.8"
      })
    }, 50)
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

  onDateChange(e) {
    const date = e.detail.value
    const dateObj = new Date(date.replace(/-/g, "/"))
    
    this.setData({
      "form.date": date,
      displayDate: date,
      displayWeekday: this.getWeekday(dateObj)
    })
  },

  onTimeChange(e) {
    this.setData({
      "form.time": e.detail.value
    })
  },

  onPickerChange(e) {
    const value = e.detail.value[0]
    const temperature = this.data.temperatureRange[value]
    this.setData({
      pickerValue: [value],
      "form.temperature": temperature
    })
  },

  selectPosition(e) {
    this.setData({
      "form.position": e.currentTarget.dataset.type
    })
  },

  onNoteChange(e) {
    this.setData({
      "form.note": e.detail.value
    })
  },

  saveRecord() {
    const [year, month, day] = this.data.form.date.split("-")
    const [hours, minutes] = this.data.form.time.split(":")
    const recordDate = new Date(year, month - 1, day, hours, minutes)
    const now = new Date()

    if (recordDate > now) {
      wx.showToast({
        title: "不能选择未来时间",
        icon: "none"
      })
      return
    }

    const recordData = {
      type: this.data.form.type,
      date: this.data.form.date,
      timestamp: recordDate.getTime(),
      detail: {
        temperature: parseFloat(this.data.form.temperature),
        position: this.data.form.position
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
      setTimeout(() => wx.navigateBack(), 1000)
      return
    }

    const detail = record.detail || {}
    const recordDate = new Date(record.timestamp)
    const dateStr = storage.formatDate(recordDate)
    const timeStr = this.formatTime(recordDate)

    const tempStr = (detail.temperature || 36.8).toFixed(1)
    const tempIndex = this.data.temperatureRange.indexOf(tempStr)

    this.setData({
      editId,
      form: {
        type: record.type,
        temperature: tempStr,
        position: detail.position || "腋下",
        date: dateStr,
        time: timeStr,
        note: record.note || ""
      },
      displayDate: dateStr,
      displayWeekday: this.getWeekday(recordDate),
      pickerValue: [tempIndex >= 0 ? tempIndex : 18]
    })

    wx.setNavigationBarTitle({
      title: "编辑体温记录"
    })
  }
})