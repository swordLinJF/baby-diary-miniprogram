const { TYPES, TYPE_MAP } = require("../../utils/constants")
const storage = require("../../utils/storage")

Page({
  data: {
    timeRange: "day",
    selectedDateRange: 'today',
    dateRangeText: '今天',
    dateRangeVisible: false,
    customStartDate: '',
    customEndDate: '',
    customMonth: '',
    customPickerYear: 2026,
    customSelectedMonth: 0,
    fabMenuOpen: false,
    emptyText: '今天还没有记录',
    loading: false,
    
    // 筛选类型
    filterTypes: [
      { type: 'all', name: '全部' },
      { type: 'milk', name: '喝奶' },
      { type: 'sleep', name: '睡觉' },
      { type: 'solid', name: '辅食' },
      { type: 'poop', name: '便便' },
      { type: 'bath', name: '洗澡' },
      { type: 'temperature', name: '体温' }
    ],
    activeFilter: 'all',
    
    // 入口类型
    entryTypes: [
      { type: 'milk', name: '喝奶', icon: "/assets/icons/milk.png" },
      { type: 'sleep', name: '睡觉', icon: "/assets/icons/sleep.png" },
      { type: 'solid', name: '辅食', icon: "/assets/icons/solid.png" },
      { type: 'poop', name: '便便', icon: "/assets/icons/poop.png" },
      { type: 'bath', name: '洗澡', icon: "/assets/icons/bath.png" },
      { type: 'temperature', name: '体温', icon: "/assets/icons/temperature.png" }
    ],
    
    // 分组记录
    groupedRecords: [],
    allRecords: []
  },

  onLoad() {
    const today = new Date()
    this.setData({ 
      customPickerYear: today.getFullYear()
    })
    this.updateDateRangeText()
    this.loadRecords()
  },

  onShow() {
    this.loadRecords()
  },

  changeTimeRange(e) {
    if (this.data.loading) return
    
    const range = e.currentTarget.dataset.range
    if (this.data.timeRange === range) return
    
    let selectedRange = 'default'
    if (range === 'day') {
      selectedRange = 'today'
    } else if (range === 'week') {
      selectedRange = 'week'
    } else if (range === 'month') {
      selectedRange = 'month'
    }
    
    this.setData({ 
      loading: true,
      timeRange: range,
      selectedDateRange: selectedRange,
      fabMenuOpen: false
    }, () => {
      this.updateDateRangeText()
      this.loadRecords()
    })
  },


  changeFilter(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      activeFilter: type
    })
    this.loadRecords()
  },

  toggleDateRange() {
    this.setData({ dateRangeVisible: true })
  },

  closeDateRange() {
    this.setData({ dateRangeVisible: false })
  },

  stopPropagation() {},

  onDayConfirm(e) {
    const date = e.detail
    const selectedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    this.setData({ customStartDate: selectedDate })
  },

  onRangeConfirm(e) {
    const [startDate, endDate] = e.detail
    const formattedStart = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`
    const formattedEnd = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`
    this.setData({
      customStartDate: formattedStart,
      customEndDate: formattedEnd
    })
  },

  onDayConfirmClick() {
    if (!this.data.customStartDate) {
      wx.showToast({
        title: '请选择日期',
        icon: 'none'
      })
      return
    }
    
    const dateParts = this.data.customStartDate.split('-')
    const startDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2])
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2])
    endDate.setHours(23, 59, 59, 999)
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate
    }, () => {
      this.updateDateRangeText()
      this.closeDateRange()
      this.loadRecords()
    })
  },

  onRangeConfirmClick() {
    if (!this.data.customStartDate || !this.data.customEndDate) {
      wx.showToast({
        title: '请选择日期范围',
        icon: 'none'
      })
      return
    }
    
    const startParts = this.data.customStartDate.split('-')
    const endParts = this.data.customEndDate.split('-')
    const startDate = new Date(startParts[0], startParts[1] - 1, startParts[2])
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(endParts[0], endParts[1] - 1, endParts[2])
    endDate.setHours(23, 59, 59, 999)
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate
    }, () => {
      this.updateDateRangeText()
      this.closeDateRange()
      this.loadRecords()
    })
  },

  prevYear() {
    this.setData({ customPickerYear: this.data.customPickerYear - 1 })
  },

  nextYear() {
    this.setData({ customPickerYear: this.data.customPickerYear + 1 })
  },

  selectMonth(e) {
    const month = e.currentTarget.dataset.month
    this.setData({ 
      customSelectedMonth: month,
      customMonth: `${this.data.customPickerYear}-${String(month).padStart(2, '0')}`
    })
  },

  confirmCustomDateRange() {
    const { customSelectedMonth, customPickerYear } = this.data
    const year = customPickerYear || new Date().getFullYear()
    const month = customSelectedMonth || (new Date().getMonth() + 1)
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    endDate.setHours(23, 59, 59, 999)
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate,
      dateRangeVisible: false
    })
    
    this.updateDateRangeText()
    this.loadRecords()
  },

  updateDateRangeText() {
    let text = ''
    const today = new Date()
    
    if (this.data.selectedDateRange === 'custom') {
      if (this.data.timeRange === 'day' && this.data.customStartDate) {
        const dateParts = this.data.customStartDate.split('-')
        text = `${dateParts[0]}年${parseInt(dateParts[1])}月${parseInt(dateParts[2])}日`
      } else if (this.data.timeRange === 'week' && this.data.customStartDate && this.data.customEndDate) {
        const startParts = this.data.customStartDate.split('-')
        const endParts = this.data.customEndDate.split('-')
        text = `${parseInt(startParts[1])}月${parseInt(startParts[2])}日 - ${parseInt(endParts[1])}月${parseInt(endParts[2])}日`
      } else if (this.data.timeRange === 'month' && this.data.customSelectedMonth) {
        text = `${this.data.customPickerYear}年${this.data.customSelectedMonth}月`
      } else {
        text = this.getDefaultDateText()
      }
    } else {
      text = this.getDefaultDateText()
    }
    
    this.setData({ dateRangeText: text })
  },

  getDefaultDateText() {
    const today = new Date()
    if (this.data.timeRange === 'day') {
      return '今天'
    } else if (this.data.timeRange === 'week') {
      return '本周'
    } else if (this.data.timeRange === 'month') {
      const year = today.getFullYear()
      const month = today.getMonth() + 1
      return `${year}年${month}月`
    }
    return ''
  },

  getDateRange() {
    if (this.data.customRangeStart && this.data.customRangeEnd) {
      return {
        startDate: this.data.customRangeStart,
        endDate: this.data.customRangeEnd
      }
    }
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    let startDate = new Date(today)
    let endDate = new Date(today)
    endDate.setHours(23, 59, 59, 999)

    if (this.data.timeRange === 'day') {
      return { startDate, endDate }
    } else if (this.data.timeRange === 'week') {
      const dayOfWeek = today.getDay()
      const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1
      startDate.setDate(today.getDate() - mondayOffset)
      startDate.setHours(0, 0, 0, 0)
      endDate = new Date(today)
      endDate.setHours(23, 59, 59, 999)
    } else if (this.data.timeRange === 'month') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1)
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      endDate.setHours(23, 59, 59, 999)
    }
    
    return { startDate, endDate }
  },

  loadRecords() {
    const { startDate, endDate } = this.getDateRange()
    let records = storage.getRecords()
    
    records = records.filter((record) => {
      const recordDate = new Date(record.date)
      return recordDate >= startDate && recordDate <= endDate
    })
    
    if (this.data.activeFilter !== "all") {
      records = records.filter((record) => record.type === this.data.activeFilter)
    }

    const decorated = records
      .slice()
      .sort((a, b) => b.timestamp - a.timestamp)
      .map((record) => this.decorateRecord(record))

    const grouped = this.groupRecordsByDate(decorated)
    const emptyText = decorated.length === 0 && this.data.timeRange === 'day' ? '今天还没有记录' : '这一段时间很安静'

    this.setData({
      allRecords: decorated,
      groupedRecords: grouped,
      loading: false,
      emptyText: decorated.length === 0 ? emptyText : this.data.emptyText
    })
  },

  groupRecordsByDate(records) {
    const groups = {}
    
    records.forEach(record => {
      const dateLabel = this.getDateLabel(record.date)
      if (!groups[dateLabel]) {
        groups[dateLabel] = []
      }
      groups[dateLabel].push(record)
    })
    
    return Object.keys(groups).map(dateLabel => ({
      dateLabel,
      records: groups[dateLabel]
    }))
  },

  getDateLabel(dateStr) {
    const today = storage.getTodayText()
    const yesterday = storage.formatDate(Date.now() - 86400000)
    
    if (dateStr === today) return '今天'
    if (dateStr === yesterday) return '昨天'
    
    const date = new Date(dateStr)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekday = weekdays[date.getDay()]
    
    return `${month}月${day}日 ${weekday}`
  },

  decorateRecord(record) {
    const type = TYPE_MAP[record.type] || {}
    const detail = record.detail || {}
    
    return {
      ...record,
      typeName: type.name || "记录",
      typeIcon: this.getTypeIcon(record.type),
      timeText: storage.formatTime(record.timestamp),
      mainValue: this.getMainValue(record.type, detail),
      tags: this.getTags(record.type, detail),
      note: detail.note || ''
    }
  },

  getTypeIcon(type) {
    const icons = {
      'milk': '/assets/icons/milk.png',
      'sleep': '/assets/icons/sleep.png',
      'solid': '/assets/icons/solid.png',
      'poop': '/assets/icons/poop.png',
      'bath': '/assets/icons/bath.png',
      'temperature': '/assets/icons/temperature.png'
    }
    return icons[type] || '/assets/icons/note.png'
  },

  getMainValue(type, detail) {
    if (type === 'milk') {
      const amount = detail.amount || 0
      return amount > 0 ? `${amount}ml` : '母乳'
    }
    if (type === 'sleep') {
      return storage.minutesText(Number(detail.minutes || 0))
    }
    if (type === 'solid') {
      return detail.food || '辅食'
    }
    if (type === 'poop') {
      return detail.status || '正常'
    }
    if (type === 'bath') {
      const minutes = detail.minutes || 0
      return minutes > 0 ? `${minutes}分钟` : '已洗澡'
    }
    if (type === 'temperature') {
      return `${detail.temperature || '--'}℃`
    }
    return '已记录'
  },

  getTags(type, detail) {
    const tags = []
    
    if (type === 'milk') {
      if (detail.milkType) {
        tags.push(detail.milkType)
        if (detail.milkType === '母乳') {
          const leftDuration = detail.leftDuration || 0
          const rightDuration = detail.rightDuration || 0
          const totalDuration = leftDuration + rightDuration
          
          if (detail.breastSide === 'left') {
            tags.push('左侧')
            if (leftDuration > 0) {
              tags.push(`${leftDuration}分钟`)
            }
          } else if (detail.breastSide === 'right') {
            tags.push('右侧')
            if (rightDuration > 0) {
              tags.push(`${rightDuration}分钟`)
            }
          } else if (detail.breastSide === 'both') {
            tags.push('双侧')
            if (totalDuration > 0) {
              tags.push(`${totalDuration}分钟`)
            }
          } else if (totalDuration > 0) {
            tags.push(`${totalDuration}分钟`)
          }
        }
      }
    }
    
    if (type === 'solid' && detail.food) {
      tags.push(detail.food)
    }
    
    if (type === 'poop') {
      if (detail.status) tags.push(detail.status)
      if (detail.color) tags.push(detail.color)
    }
    
    if (type === 'bath' && detail.type) {
      tags.push(detail.type)
    }
    
    return tags
  },

  toggleFabMenu() {
    this.setData({
      fabMenuOpen: !this.data.fabMenuOpen
    })
  },

  goEntry(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      fabMenuOpen: false
    })
    
    if (type === 'solid') {
      wx.navigateTo({ url: '/pages/solid-entry/index' })
    } else if (type === 'bath') {
      wx.navigateTo({ url: '/pages/bath-entry/index' })
    } else if (type === 'temperature') {
      wx.navigateTo({ url: '/pages/temperature-entry/index' })
    } else if (type === 'sleep') {
      wx.navigateTo({ url: '/pages/sleep-entry/index' })
    } else if (type === 'poop') {
      wx.navigateTo({ url: '/pages/poop-entry/index' })
    } else {
      wx.navigateTo({ url: '/pages/entry/index' })
    }
  },

  editRecord(e) {
    const id = e.currentTarget.dataset.id
    const record = this.data.allRecords.find(r => r.id === id)
    
    if (record && record.type === 'solid') {
      wx.navigateTo({ url: `/pages/solid-entry/index?editId=${id}` })
    } else if (record && record.type === 'bath') {
      wx.navigateTo({ url: `/pages/bath-entry/index?editId=${id}` })
    } else if (record && record.type === 'temperature') {
      wx.navigateTo({ url: `/pages/temperature-entry/index?editId=${id}` })
    } else if (record && record.type === 'sleep') {
      wx.navigateTo({ url: `/pages/sleep-entry/index?editId=${id}` })
    } else if (record && record.type === 'poop') {
      wx.navigateTo({ url: `/pages/poop-entry/index?editId=${id}` })
    } else {
      wx.navigateTo({ url: `/pages/entry/index?editId=${id}` })
    }
  }
})