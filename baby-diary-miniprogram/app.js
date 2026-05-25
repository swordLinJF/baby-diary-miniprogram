App({
  globalData: {
    statusBarHeight: 0,
    navBarHeight: 0,
    windowInfo: null
  },
  onLaunch() {
    const windowInfo = wx.getWindowInfo()
    const statusBarHeight = windowInfo.statusBarHeight
    // 微信小程序默认导航栏高度
    const navBarHeight = statusBarHeight + 44
    
    this.globalData.windowInfo = windowInfo
    this.globalData.statusBarHeight = statusBarHeight
    this.globalData.navBarHeight = navBarHeight
  }
})
