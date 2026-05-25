const storage = require("../../utils/storage");

Page({
  data: {
    form: {
      type: "poop",
      date: "",
      time: "",
      status: "正常",
      color: "黄色",
      rash: "无",
      note: ""
    },
    displayDate: "",
    displayDateOnly: "",
    displayWeekday: "",
    todayCount: 0,
    editId: null
  },

  onLoad(options) {
    const now = new Date();
    const dateStr = storage.formatDate(now);
    const timeStr = this.formatTime(now);

    this.setData({
      "form.date": dateStr,
      "form.time": timeStr,
      displayDate: this.formatDisplayDate(dateStr),
      displayDateOnly: this.formatDisplayDateOnly(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount: this.getTodayPoopCount(dateStr)
    });

    if (options.editId) {
      this.loadRecordForEdit(options.editId);
    }
  },

  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  },

  formatDisplayDate(dateStr) {
    const [year, month, day] = dateStr.split("-");
    return `${year}年${parseInt(month)}月${parseInt(day)}日`;
  },

  formatDisplayDateOnly(dateStr) {
    const [year, month, day] = dateStr.split("-");
    return `${parseInt(month)}月${parseInt(day)}日`;
  },

  getWeekday(dateStr) {
    const [year, month, day] = dateStr.split("-");
    const date = new Date(year, month - 1, day);
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return weekdays[date.getDay()];
  },

  getTodayPoopCount(dateStr) {
    const records = storage.getRecords();
    return records.filter(r => r.type === "poop" && r.date === dateStr).length;
  },

  onDateChange(e) {
    const date = e.detail.value;
    this.setData({
      "form.date": date,
      displayDate: this.formatDisplayDate(date),
      displayDateOnly: this.formatDisplayDateOnly(date),
      displayWeekday: this.getWeekday(date),
      todayCount: this.getTodayPoopCount(date)
    });
  },

  onTimeChange(e) {
    this.setData({
      "form.time": e.detail.value
    });
  },

  selectStatus(e) {
    this.setData({
      "form.status": e.currentTarget.dataset.status
    });
  },

  selectColor(e) {
    this.setData({
      "form.color": e.currentTarget.dataset.color
    });
  },

  selectRash(e) {
    this.setData({
      "form.rash": e.currentTarget.dataset.rash
    });
  },

  onNoteChange(e) {
    this.setData({
      "form.note": e.detail.value
    });
  },

  saveRecord() {
    const [year, month, day] = this.data.form.date.split("-");
    const [hours, minutes] = this.data.form.time.split(":");
    const recordDate = new Date(year, month - 1, day, hours, minutes);

    const recordData = {
      type: this.data.form.type,
      date: this.data.form.date,
      timestamp: recordDate.getTime(),
      detail: {
        status: this.data.form.status,
        color: this.data.form.color,
        rash: this.data.form.rash
      },
      note: this.data.form.note
    };

    if (this.data.editId) {
      storage.updateRecord(this.data.editId, recordData);
    } else {
      storage.saveRecord(recordData);
    }

    wx.showToast({
      title: "已保存",
      icon: "success"
    });
    setTimeout(() => wx.navigateBack(), 500);
  },

  loadRecordForEdit(editId) {
    const records = storage.getRecords();
    const record = records.find(r => r.id === editId);

    if (!record) {
      wx.showToast({
        title: "记录不存在",
        icon: "none"
      });
      setTimeout(() => wx.navigateBack(), 500);
      return;
    }

    const detail = record.detail || {};
    const recordDate = new Date(record.timestamp);
    const dateStr = storage.formatDate(recordDate);
    const timeStr = this.formatTime(recordDate);

    this.setData({
      editId,
      form: {
        type: record.type,
        date: dateStr,
        time: timeStr,
        status: detail.status || "正常",
        color: detail.color || "黄色",
        rash: detail.rash || "无",
        note: record.note || ""
      },
      displayDate: this.formatDisplayDate(dateStr),
      displayDateOnly: this.formatDisplayDateOnly(dateStr),
      displayWeekday: this.getWeekday(dateStr),
      todayCount: this.getTodayPoopCount(dateStr)
    });

    wx.setNavigationBarTitle({
      title: "编辑便便记录"
    });
  }
});