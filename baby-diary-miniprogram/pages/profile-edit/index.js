const { DEFAULT_PROFILE } = require("../../utils/constants")
const storage = require("../../utils/storage")

const genders = ["未设置", "男宝", "女宝"]

Page({
  data: {
    profile: DEFAULT_PROFILE,
    genders,
    genderIndex: 0
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: "宝宝资料"
    })
    this.loadPage()
  },

  loadPage() {
    const profile = storage.getProfile()
    this.setData({
      profile,
      genderIndex: Math.max(0, genders.indexOf(profile.gender))
    })
  },

  onProfileInput(event) {
    const field = event.currentTarget.dataset.field
    this.setData({
      [`profile.${field}`]: event.detail.value
    })
  },

  onGenderChange(event) {
    const index = Number(event.detail.value)
    this.setData({
      genderIndex: index,
      "profile.gender": genders[index]
    })
  },

  onBirthdayChange(event) {
    this.setData({
      "profile.birthday": event.detail.value
    })
  },

  saveProfile() {
    storage.setProfile(this.data.profile)
    wx.showToast({
      title: "已保存",
      icon: "success"
    })
    setTimeout(() => {
      wx.navigateBack()
    }, 500)
  }
})
