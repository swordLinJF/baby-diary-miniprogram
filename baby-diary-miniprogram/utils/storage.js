const { DEFAULT_PROFILE } = require("./constants")

const RECORDS_KEY = "baby_records"
const PROFILE_KEY = "baby_profile"
const ACTIVE_SLEEP_KEY = "baby_active_sleep"
const ACTIVE_BATH_KEY = "baby_active_bath"

function pad(num) {
  return num < 10 ? `0${num}` : `${num}`
}

function formatDate(date) {
  const value = new Date(date)
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

function formatTime(date) {
  const value = new Date(date)
  return `${pad(value.getHours())}:${pad(value.getMinutes())}`
}

function formatMonthDay(date) {
  const value = new Date(date)
  return `${value.getMonth() + 1}月${value.getDate()}日`
}

function getTimestamp(dateText, timeText) {
  const [year, month, day] = dateText.split("-").map(Number)
  const [hour, minute] = timeText.split(":").map(Number)
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime()
}

function getTodayText() {
  return formatDate(new Date())
}

function getRecords() {
  return wx.getStorageSync(RECORDS_KEY) || []
}

function setRecords(records) {
  wx.setStorageSync(RECORDS_KEY, records)
}

function saveRecord(record) {
  const records = getRecords()
  const nextRecord = {
    ...record,
    id: record.id || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: record.createdAt || Date.now()
  }
  records.unshift(nextRecord)
  setRecords(records)
  return nextRecord
}

function deleteRecord(id) {
  setRecords(getRecords().filter((record) => record.id !== id))
}

function updateRecord(id, recordData) {
  const records = getRecords()
  const index = records.findIndex(r => r.id === id)
  if (index !== -1) {
    records[index] = {
      ...records[index],
      ...recordData,
      id,
      updatedAt: Date.now()
    }
    setRecords(records)
    return records[index]
  }
  return null
}

function getProfile() {
  return {
    ...DEFAULT_PROFILE,
    ...(wx.getStorageSync(PROFILE_KEY) || {})
  }
}

function setProfile(profile) {
  wx.setStorageSync(PROFILE_KEY, {
    ...getProfile(),
    ...profile
  })
}

function getActiveSleep() {
  return wx.getStorageSync(ACTIVE_SLEEP_KEY) || null
}

function setActiveSleep(value) {
  wx.setStorageSync(ACTIVE_SLEEP_KEY, value)
}

function clearActiveSleep() {
  wx.removeStorageSync(ACTIVE_SLEEP_KEY)
}

function saveSleepTimer(startTime) {
  wx.setStorageSync(ACTIVE_SLEEP_KEY, { startTime })
}

function getSleepTimer() {
  return wx.getStorageSync(ACTIVE_SLEEP_KEY) || null
}

function clearSleepTimer() {
  wx.removeStorageSync(ACTIVE_SLEEP_KEY)
}

function saveBathTimer(startTime) {
  wx.setStorageSync(ACTIVE_BATH_KEY, { startTime })
}

function getBathTimer() {
  return wx.getStorageSync(ACTIVE_BATH_KEY) || null
}

function clearBathTimer() {
  wx.removeStorageSync(ACTIVE_BATH_KEY)
}

function clearAllLocalData() {
  wx.removeStorageSync(RECORDS_KEY)
  wx.removeStorageSync(PROFILE_KEY)
  wx.removeStorageSync(ACTIVE_SLEEP_KEY)
  wx.removeStorageSync(ACTIVE_BATH_KEY)
}

function getAgeText(birthday) {
  if (!birthday) return "未设置生日"
  const birth = new Date(`${birthday}T00:00:00`)
  const today = new Date()
  if (Number.isNaN(birth.getTime()) || birth > today) return "生日待确认"
  const diffDays = Math.floor((today - birth) / 86400000)
  if (diffDays < 30) return `${diffDays + 1}天`
  const months = (today.getFullYear() - birth.getFullYear()) * 12 + today.getMonth() - birth.getMonth()
  if (months < 24) return `${Math.max(1, months)}个月`
  const years = Math.floor(months / 12)
  const restMonths = months % 12
  return restMonths ? `${years}岁${restMonths}个月` : `${years}岁`
}

function minutesText(minutes) {
  if (!minutes) return "0分钟"
  const hour = Math.floor(minutes / 60)
  const minute = minutes % 60
  if (!hour) return `${minute}分钟`
  return minute ? `${hour}小时${minute}分钟` : `${hour}小时`
}

module.exports = {
  formatDate,
  formatTime,
  formatMonthDay,
  getTimestamp,
  getTodayText,
  getRecords,
  setRecords,
  saveRecord,
  deleteRecord,
  updateRecord,
  getProfile,
  setProfile,
  getActiveSleep,
  setActiveSleep,
  clearActiveSleep,
  saveSleepTimer,
  getSleepTimer,
  clearSleepTimer,
  saveBathTimer,
  getBathTimer,
  clearBathTimer,
  clearAllLocalData,
  getAgeText,
  minutesText
}
