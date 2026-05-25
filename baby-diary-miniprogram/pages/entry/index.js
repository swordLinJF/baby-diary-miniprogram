const storage = require("../../utils/storage")

Page({
  data: {
    form: {
      type: "milk",
      milkType: "母乳",
      breastSide: "left",
      leftDuration: 10,
      rightDuration: 10,
      amount: 180,
      date: "",
      time: "",
      note: ""
    },
    amountArray: [],
    amountIndex: 0,
    displayDate: "",
    displayWeekday: "",
    todayCount: 0,
    displayAmount: 180,
    gapText: "",
    lastMilkType: "",
    todayBreastDuration: "",
    editId: null
  },

  onLoad(options) {
    const now = new Date()
    const dateStr = storage.formatDate(now)
    const timeStr = this.formatTime(now)

    // 生成奶量数组
    const amountArray = []
    for (let i = 0; i <= 500; i += 10) {
      amountArray.push(i)
    }
    const initialAmount = 180
    const amountIndex = amountArray.indexOf(initialAmount)

    // 获取今天记录次数
    const todayCount = this.getTodayMilkCount(dateStr)

    // 获取距离上次喂奶的时间间隔和类型
    const { gapText, lastMilkType } = this.getLastMilkGapText()

    // 获取今天母乳喂养总时长
    const todayBreastDuration = this.getTodayBreastDuration(dateStr)

    this.setData({
      amountArray,
      amountIndex,
      "form.date": dateStr,
      "form.time": timeStr,
      displayDate: this.formatDisplayDate(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount,
      displayAmount: initialAmount,
      gapText,
      lastMilkType,
      todayBreastDuration
    })

    if (options.editId) {
      // 编辑模式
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

  getWeekday(dateStr) {
    const [year, month, day] = dateStr.split("-")
    const date = new Date(year, month - 1, day)
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"]
    return weekdays[date.getDay()]
  },

  getTodayMilkCount(dateStr) {
    const records = storage.getRecords()
    return records.filter(r => r.type === "milk" && r.date === dateStr).length
  },

  getLastMilkGapText() {
    const records = storage.getRecords()
    const milkRecords = records
      .filter(r => r.type === "milk")
      .sort((a, b) => b.timestamp - a.timestamp)
    
    if (milkRecords.length === 0) {
      return { gapText: "", lastMilkType: "" }
    }
    
    const lastMilk = milkRecords[0]
    const now = Date.now()
    const gap = now - lastMilk.timestamp
    
    const minutes = Math.floor(gap / 60000)
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    
    let gapText = ""
    if (hours > 0) {
      gapText = `${hours}小时${mins}分钟`
    } else {
      gapText = `${mins}分钟`
    }
    
    const detail = lastMilk.detail || {}
    const lastMilkType = detail.milkType || "母乳"
    
    return { gapText, lastMilkType }
  },

  getTodayBreastDuration(dateStr) {
    const records = storage.getRecords()
    const todayRecords = records.filter(r => r.type === "milk" && r.date === dateStr)
    
    let totalMinutes = 0
    todayRecords.forEach(record => {
      const detail = record.detail || {}
      if (detail.milkType === "母乳") {
        const leftDuration = detail.leftDuration || 0
        const rightDuration = detail.rightDuration || 0
        totalMinutes += leftDuration + rightDuration
      }
    })
    
    if (totalMinutes === 0) {
      return ""
    }
    
    const hours = Math.floor(totalMinutes / 60)
    const mins = totalMinutes % 60
    
    if (hours > 0) {
      return `${hours}小时${mins}分钟`
    } else {
      return `${mins}分钟`
    }
  },

  onDateChange(e) {
    const selectedDate = e.detail.value;
    const now = new Date();
    const today = storage.formatDate(now);
    
    if (selectedDate > today) {
      wx.showToast({
        title: '不能选择未来日期',
        icon: 'none'
      });
      return;
    }
    
    const todayCount = this.getTodayMilkCount(selectedDate);
    this.setData({
      "form.date": selectedDate,
      displayDate: this.formatDisplayDate(selectedDate),
      displayWeekday: this.getWeekday(selectedDate),
      todayCount
    });
  },

  onTimeChange(e) {
    const selectedTime = e.detail.value;
    const now = new Date();
    const today = storage.formatDate(now);
    
    if (this.data.form.date === today) {
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const nowHours = now.getHours();
      const nowMinutes = now.getMinutes();
      
      if (hours > nowHours || (hours === nowHours && minutes > nowMinutes)) {
        wx.showToast({
          title: '不能选择未来时间',
          icon: 'none'
        });
        return;
      }
    }
    
    this.setData({
      "form.time": selectedTime
    });
  },

  selectMilkType(e) {
    this.setData({
      "form.milkType": e.currentTarget.dataset.type
    })
  },

  selectSide(e) {
    this.setData({
      "form.breastSide": e.currentTarget.dataset.side
    })
  },

  onDurationChange(e) {
    const side = e.currentTarget.dataset.side
    const value = e.detail.value
    const key = side === "left" ? "form.leftDuration" : "form.rightDuration"
    this.setData({
      [key]: value
    })
  },

  onAmountChange(e) {
    const index = e.detail.value[0]
    const amount = this.data.amountArray[index]
    this.setData({
      amountIndex: index,
      "form.amount": amount,
      displayAmount: amount
    })
  },

  onNoteChange(e) {
    this.setData({
      "form.note": e.detail.value
    })
  },

  saveRecord() {
    const now = new Date();
    const [year, month, day] = this.data.form.date.split("-");
    const [hours, minutes] = this.data.form.time.split(":");
    const recordDate = new Date(year, month - 1, day, hours, minutes);
    
    if (recordDate > now) {
      wx.showToast({
        title: '不能保存未来时间的记录',
        icon: 'none'
      });
      return;
    }

    const detail = {
      milkType: this.data.form.milkType
    }

    if (this.data.form.milkType === "母乳") {
      detail.breastSide = this.data.form.breastSide
      if (this.data.form.breastSide === "left" || this.data.form.breastSide === "both") {
        detail.leftDuration = Number(this.data.form.leftDuration) || 0
      }
      if (this.data.form.breastSide === "right" || this.data.form.breastSide === "both") {
        detail.rightDuration = Number(this.data.form.rightDuration) || 0
      }
    } else {
      detail.amount = Number(this.data.form.amount)
    }

    const recordData = {
      type: this.data.form.type,
      date: this.data.form.date,
      timestamp: recordDate.getTime(),
      detail: detail,
      note: this.data.form.note
    }

    if (this.data.editId) {
      // 更新模式
      storage.updateRecord(this.data.editId, recordData)
    } else {
      // 新建模式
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
    const amount = detail.amount || 180
    const amountIndex = this.data.amountArray.indexOf(amount) !== -1 
      ? this.data.amountArray.indexOf(amount) 
      : 0

    const recordDate = new Date(record.timestamp)
    const dateStr = storage.formatDate(recordDate)
    const timeStr = this.formatTime(recordDate)
    const todayCount = this.getTodayMilkCount(dateStr)

    this.setData({
      editId,
      form: {
        type: record.type,
        milkType: detail.milkType || "母乳",
        breastSide: detail.breastSide || "left",
        leftDuration: detail.leftDuration || 10,
        rightDuration: detail.rightDuration || 10,
        amount: amount,
        date: dateStr,
        time: timeStr,
        note: record.note || ""
      },
      amountIndex,
      displayDate: this.formatDisplayDate(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount,
      displayAmount: amount
    })

    wx.setNavigationBarTitle({
      title: "编辑喝奶记录"
    })
  }
})