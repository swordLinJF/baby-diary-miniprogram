const { DEFAULT_PROFILE } = require("../../utils/constants")
const storage = require("../../utils/storage")

Page({
  data: {
    recordCount: 0,
    storageSize: "0KB",
    importText: ""
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: "本地备份"
    })
    this.loadPage()
  },

  loadPage() {
    const profile = storage.getProfile()
    const records = storage.getRecords()
    const backupText = JSON.stringify({
      profile,
      records,
      activeSleep: storage.getActiveSleep()
    })

    this.setData({
      recordCount: records.length,
      storageSize: `${Math.max(1, Math.ceil(backupText.length / 1024))}KB`
    })
  },

  exportData() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: storage.getProfile(),
      records: storage.getRecords(),
      activeSleep: storage.getActiveSleep()
    }
    wx.setClipboardData({
      data: JSON.stringify(data, null, 2),
      success: () => {
        wx.showToast({
          title: "已复制",
          icon: "success"
        })
      }
    })
  },

  onImportInput(event) {
    this.setData({
      importText: event.detail.value
    })
  },

  importData() {
    if (!this.data.importText.trim()) {
      wx.showToast({
        title: "请先粘贴备份",
        icon: "none"
      })
      return
    }

    let data
    try {
      data = JSON.parse(this.data.importText)
    } catch (error) {
      wx.showToast({
        title: "JSON 格式不正确",
        icon: "none"
      })
      return
    }

    if (!Array.isArray(data.records)) {
      wx.showToast({
        title: "备份缺少记录列表",
        icon: "none"
      })
      return
    }

    wx.showModal({
      title: "导入备份",
      content: "导入会覆盖当前本地资料和记录，确认继续吗？",
      confirmColor: "#FF6FA3",
      success: (res) => {
        if (!res.confirm) return
        storage.setRecords(data.records)
        storage.setProfile(data.profile || DEFAULT_PROFILE)
        if (data.activeSleep) {
          storage.setActiveSleep(data.activeSleep)
        } else {
          storage.clearActiveSleep()
        }
        this.setData({
          importText: ""
        })
        wx.showToast({
          title: "导入成功",
          icon: "success"
        })
        this.loadPage()
      }
    })
  },

  clearData() {
    wx.showModal({
      title: "清空数据",
      content: "这会删除宝宝资料、全部记录和进行中的睡眠计时，确认清空吗？",
      confirmColor: "#b2473e",
      success: (res) => {
        if (!res.confirm) return
        storage.clearAllLocalData()
        wx.showToast({
          title: "已清空",
          icon: "success"
        })
        this.setData({
          importText: ""
        })
        this.loadPage()
      }
    })
  }
})
