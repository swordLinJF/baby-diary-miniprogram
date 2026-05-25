const storage = require("../../utils/storage")

Page({
  data: {
    profile: {},
    hasProfile: false,
    avatarInitial: '',
    daysSinceBirth: 0,
    navSpacerHeight: 0
  },

  onShow() {
    this.loadPage()
  },

  loadPage() {
    const profile = storage.getProfile()
    const hasProfile = !!profile.babyName
    
    let avatarInitial = ''
    let daysSinceBirth = 0
    
    if (hasProfile && profile.babyName) {
      avatarInitial = profile.babyName.charAt(0).toUpperCase()
      
      if (profile.birthday) {
        const birthday = new Date(profile.birthday)
        const today = new Date()
        const diffTime = Math.abs(today - birthday)
        daysSinceBirth = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      }
    }
    
    this.setData({
      profile,
      hasProfile,
      avatarInitial,
      daysSinceBirth
    })
  },

  goToProfile() {
    wx.navigateTo({
      url: "/pages/profile-edit/index"
    })
  },

  goToBackup() {
    wx.navigateTo({
      url: "/pages/backup/index"
    })
  },

  goToReminders() {
    // 预留提醒设置页面
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  goToAbout() {
    wx.navigateTo({
      url: "/pages/about/index"
    })
  }
})
