const storage = require('../../utils/storage.js');

Page({
  data: {
    timeRange: 'day',
    selectedDateRange: 'today',
    dateRangeText: '2026年5月21日',
    dateRangeVisible: false,
    showCustomDatePicker: false,
    customStartDate: '',
    customEndDate: '',
    customMonth: '',
    today: '',
    
    customRangeStart: null,
    customRangeEnd: null,
    
    customPickerYear: 2026,
    customSelectedMonth: 0,
    
    daySleepData: {},
    dayMilkData: {},
    dayTempData: {},
    daySolidData: {},
    dayPoopData: {},
    dayBathData: {},
    daySleepTotal: '',
    dayMilkTotal: '',
    dayTempAvg: '',
    daySolidCount: '',
    dayPoopCount: '',
    dayBathDuration: '',
    daySummaryMain: '',
    daySummarySub: '',
    
    sleepData: {},
    milkData: {},
    tempData: {},
    solidData: {},
    poopData: {},
    bathData: {},
    summaryMain: '',
    summarySub: ''
  },

  onLoad() {
    const today = new Date();
    const todayStr = this.formatDateForPicker(today);
    this.setData({ 
      today: todayStr,
      customPickerYear: today.getFullYear()
    });
    this.updateDateRangeText();
    this.loadStats();
  },

  formatDateForPicker(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  handleCalendarLoad(e) {
    console.log('日历加载完成');
  },

  handleDayClick(e) {
    const { year, month, day } = e.detail.checked;
    const selectedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    this.setData({ customStartDate: selectedDate });
  },

  handleWeekClick(e) {
    const { year, month, day } = e.detail.checked;
    const selectedDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    if (!this.data.customStartDate) {
      this.setData({ customStartDate: selectedDate });
    } else if (!this.data.customEndDate) {
      const startDate = new Date(this.data.customStartDate);
      const endDate = new Date(selectedDate);
      
      if (endDate < startDate) {
        wx.showToast({
          title: '结束日期需晚于开始日期',
          icon: 'none'
        });
        return;
      }
      
      const diffTime = Math.abs(endDate - startDate);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 6) {
        const maxEndDate = new Date(startDate);
        maxEndDate.setDate(startDate.getDate() + 6);
        
        const adjustedDate = `${maxEndDate.getFullYear()}-${String(maxEndDate.getMonth() + 1).padStart(2, '0')}-${String(maxEndDate.getDate()).padStart(2, '0')}`;
        
        this.setData({ customEndDate: adjustedDate });
        
        wx.showToast({
          title: '已自动调整为最大范围',
          icon: 'none'
        });
      } else {
        this.setData({ customEndDate: selectedDate });
      }
    } else {
      this.setData({
        customStartDate: selectedDate,
        customEndDate: ''
      });
    }
  },

  prevYear() {
    this.setData({ customPickerYear: this.data.customPickerYear - 1 });
  },

  nextYear() {
    this.setData({ customPickerYear: this.data.customPickerYear + 1 });
  },

  selectMonth(e) {
    const month = e.currentTarget.dataset.month;
    const year = this.data.customPickerYear;
    this.setData({ 
      customSelectedMonth: month,
      customMonth: `${year}-${String(month).padStart(2, '0')}`
    });
  },

  confirmCustomDateRange() {
    const { timeRange, customStartDate, customEndDate, customMonth, customSelectedMonth, customPickerYear } = this.data;
    let startDate, endDate;
    
    if (timeRange === 'day') {
      if (customStartDate) {
        startDate = new Date(customStartDate);
      } else {
        startDate = new Date();
      }
      endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
    } else if (timeRange === 'week') {
      if (customStartDate) {
        startDate = new Date(customStartDate);
        if (customEndDate) {
          endDate = new Date(customEndDate);
        } else {
          endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + 6);
        }
      } else {
        const today = new Date();
        startDate = new Date(today);
        endDate = new Date(today);
        endDate.setDate(today.getDate() + 6);
      }
      endDate.setHours(23, 59, 59, 999);
    } else if (timeRange === 'month') {
      const year = customPickerYear || new Date().getFullYear();
      const month = customSelectedMonth || (new Date().getMonth() + 1);
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0);
      endDate.setHours(23, 59, 59, 999);
    }
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate,
      showCustomDatePicker: false,
      dateRangeVisible: false
    });
    
    this.updateDateRangeText();
    this.loadStats();
  },

  onShow() {
    this.loadStats();
  },

  changeTimeRange(e) {
    const range = e.currentTarget.dataset.range;
    
    let selectedRange = 'default';
    if (range === 'day') {
      selectedRange = 'today';
    } else if (range === 'week') {
      selectedRange = 'week';
    } else if (range === 'month') {
      selectedRange = 'month';
    }
    
    this.setData({ 
      timeRange: range,
      selectedDateRange: selectedRange
    }, () => {
      this.updateDateRangeText();
      this.loadStats();
    });
  },

  toggleDateRange() {
    this.setData({ 
      dateRangeVisible: true,
      showCustomDatePicker: true 
    });
  },

  closeDateRange() {
    this.setData({ 
      dateRangeVisible: false,
      showCustomDatePicker: false
    });
  },

  stopPropagation() {
  },

  onDayConfirm(e) {
    const date = e.detail;
    const selectedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    this.setData({ customStartDate: selectedDate });
  },

  onRangeConfirm(e) {
    const [startDate, endDate] = e.detail;
    const formattedStart = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
    const formattedEnd = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
    this.setData({
      customStartDate: formattedStart,
      customEndDate: formattedEnd
    });
  },

  onDayConfirmClick() {
    if (!this.data.customStartDate) {
      wx.showToast({
        title: '请选择日期',
        icon: 'none'
      });
      return;
    }
    
    const dateParts = this.data.customStartDate.split('-');
    const startDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    endDate.setHours(23, 59, 59, 999);
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate
    }, () => {
      this.updateDateRangeText();
      this.closeDateRange();
      this.loadStats();
    });
  },

  onRangeConfirmClick() {
    if (!this.data.customStartDate || !this.data.customEndDate) {
      wx.showToast({
        title: '请选择日期范围',
        icon: 'none'
      });
      return;
    }
    
    const startParts = this.data.customStartDate.split('-');
    const endParts = this.data.customEndDate.split('-');
    const startDate = new Date(startParts[0], startParts[1] - 1, startParts[2]);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(endParts[0], endParts[1] - 1, endParts[2]);
    endDate.setHours(23, 59, 59, 999);
    
    this.setData({
      selectedDateRange: 'custom',
      customRangeStart: startDate,
      customRangeEnd: endDate
    }, () => {
      this.updateDateRangeText();
      this.closeDateRange();
      this.loadStats();
    });
  },

  updateDateRangeText() {
    let text = '';
    const today = new Date();
    
    if (this.data.selectedDateRange === 'custom') {
      if (this.data.timeRange === 'day' && this.data.customStartDate) {
        const dateParts = this.data.customStartDate.split('-');
        text = `${dateParts[0]}年${parseInt(dateParts[1])}月${parseInt(dateParts[2])}日`;
      } else if (this.data.timeRange === 'week' && this.data.customStartDate && this.data.customEndDate) {
        const startParts = this.data.customStartDate.split('-');
        const endParts = this.data.customEndDate.split('-');
        text = `${parseInt(startParts[1])}月${parseInt(startParts[2])}日 - ${parseInt(endParts[1])}月${parseInt(endParts[2])}日`;
      } else if (this.data.timeRange === 'month' && this.data.customSelectedMonth) {
        text = `${this.data.customPickerYear}年${this.data.customSelectedMonth}月`;
      } else {
        text = this.getDefaultDateText();
      }
    } else {
      text = this.getDefaultDateText();
    }
    
    this.setData({ dateRangeText: text });
  },

  getDefaultDateText() {
    const today = new Date();
    if (this.data.timeRange === 'day') {
      return '今天';
    } else if (this.data.timeRange === 'week') {
      return '本周';
    } else if (this.data.timeRange === 'month') {
      const year = today.getFullYear();
      const month = today.getMonth() + 1;
      return `${year}年${month}月`;
    }
    return '';
  },

  getDateRange() {
    if (this.data.customRangeStart && this.data.customRangeEnd) {
      return {
        startDate: this.data.customRangeStart,
        endDate: this.data.customRangeEnd
      };
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let startDate = new Date(today);
    let endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999);

    if (this.data.timeRange === 'day') {
      return { startDate, endDate };
    } else if (this.data.timeRange === 'week') {
      const dayOfWeek = today.getDay();
      const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      startDate.setDate(today.getDate() - mondayOffset);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(today);
      endDate.setHours(23, 59, 59, 999);
    } else if (this.data.timeRange === 'month') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    }
    
    return { startDate, endDate };
  },

  getPreviousRange(currentStart, currentEnd) {
    if (this.data.timeRange === 'month') {
      const prevMonthEnd = new Date(currentStart);
      prevMonthEnd.setHours(23, 59, 59, 999);
      prevMonthEnd.setDate(0);
      
      const prevMonthStart = new Date(prevMonthEnd.getFullYear(), prevMonthEnd.getMonth(), 1);
      prevMonthStart.setHours(0, 0, 0, 0);
      
      return { startDate: prevMonthStart, endDate: prevMonthEnd };
    }
    
    if (this.data.customRangeStart && this.data.customRangeEnd) {
      const daysDiff = Math.ceil((currentEnd - currentStart) / (1000 * 60 * 60 * 24)) + 1;
      const prevEnd = new Date(currentStart);
      prevEnd.setHours(23, 59, 59, 999);
      prevEnd.setDate(prevEnd.getDate() - 1);
      
      const prevStart = new Date(prevEnd);
      prevStart.setHours(0, 0, 0, 0);
      prevStart.setDate(prevStart.getDate() - daysDiff + 1);
      
      return { startDate: prevStart, endDate: prevEnd };
    }
    
    const daysDiff = Math.ceil((currentEnd - currentStart) / (1000 * 60 * 60 * 24)) + 1;
    const prevEnd = new Date(currentStart);
    prevEnd.setHours(23, 59, 59, 999);
    prevEnd.setDate(prevEnd.getDate() - 1);
    
    const prevStart = new Date(prevEnd);
    prevStart.setHours(0, 0, 0, 0);
    prevStart.setDate(prevStart.getDate() - daysDiff + 1);
    
    return { startDate: prevStart, endDate: prevEnd };
  },

  getDateRangeRecords() {
    const { startDate, endDate } = this.getDateRange();
    
    const startDateStr = storage.formatDate(startDate);
    const endDateStr = storage.formatDate(endDate);
    
    const records = storage.getRecords();
    
    const filteredRecords = records.filter((r) => {
      const recordDateStr = r.date;
      return recordDateStr >= startDateStr && recordDateStr <= endDateStr;
    });
    
    return filteredRecords;
  },

  getYesterdayRecords() {
    const { startDate, endDate } = this.getDateRange();
    const yesterday = new Date(startDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStart = new Date(yesterday);
    yesterdayStart.setHours(0, 0, 0, 0);
    const yesterdayEnd = new Date(yesterday);
    yesterdayEnd.setHours(23, 59, 59, 999);
    
    const records = storage.getRecords();
    return records.filter((r) => {
      const recordDate = new Date(r.date);
      return recordDate >= yesterdayStart && recordDate <= yesterdayEnd;
    });
  },

  loadStats() {
    const allRecords = storage.getRecords();
    
    if (this.data.timeRange === 'day') {
      this.loadDayStats();
    } else {
      this.loadTrendStats();
    }
  },

  loadDayStats() {
    const records = this.getDateRangeRecords();

    const daySleepData = this.calculateDaySleepData(records);
    const dayMilkData = this.calculateDayMilkData(records);
    const dayTempData = this.calculateDayTempData(records);
    const daySolidData = this.calculateDaySolidData(records);
    const dayPoopData = this.calculateDayPoopData(records);
    const dayBathData = this.calculateDayBathData(records);

    const summary = this.generateDaySummary(
      daySleepData,
      dayMilkData,
      dayTempData,
      daySolidData,
      dayPoopData,
      dayBathData
    );

    let dayBathDuration = dayBathData.durationText;
    if (dayBathData.isMultiple) {
      dayBathDuration = `${dayBathData.totalDuration}分钟`;
    }

    this.setData({
      daySleepData,
      dayMilkData,
      dayTempData,
      daySolidData,
      dayPoopData,
      dayBathData,
      daySummaryMain: summary.main,
      daySummarySub: summary.sub,
      daySleepTotal: daySleepData.totalText,
      dayMilkTotal: dayMilkData.totalText,
      dayTempAvg: dayTempData.avgText,
      daySolidCount: daySolidData.countText,
      dayPoopCount: dayPoopData.countText,
      dayBathDuration,
    });
  },

  calculateDaySleepData(records) {
    const sleepRecords = records.filter((r) => r.type === 'sleep');

    if (sleepRecords.length === 0) {
      return {
        hasData: false,
        segments: [],
        totalText: '总睡眠 0h',
        compareText: '',
        trendColor: '#8A8A84',
      };
    }

    const totalMinutes = sleepRecords.reduce(
      (sum, r) => sum + Number(r.detail?.minutes || 0),
      0
    );
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const totalText = `总睡眠 ${hours}.${Math.round(mins/6)}h`;

    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdaySleepRecords = yesterdayRecords.filter((r) => r.type === 'sleep');
    const yesterdayTotalMinutes = yesterdaySleepRecords.reduce(
      (sum, r) => sum + Number(r.detail?.minutes || 0),
      0
    );
    
    let compareText = '';
    let trendColor = '#8A8A84';
    const diffMinutes = totalMinutes - yesterdayTotalMinutes;
    
    if (yesterdaySleepRecords.length > 0) {
      if (diffMinutes > 0) {
        compareText = `↑ 比昨天多睡 ${diffMinutes} 分钟`;
        trendColor = '#7FA77D';
      } else if (diffMinutes < 0) {
        compareText = `↓ 比昨天少睡 ${Math.abs(diffMinutes)} 分钟`;
        trendColor = '#C58D7B';
      } else {
        compareText = '和昨天差不多';
      }
    }

    const segments = sleepRecords.map((record) => {
      let startTime = record.detail?.startTime || '00:00';
      let endTime = record.detail?.endTime || '00:00';

      if (!record.detail?.startTime || !record.detail?.endTime) {
        const timeStr = storage.formatTime(record.timestamp);
        startTime = timeStr;
        const [h, m] = timeStr.split(':').map(Number);
        const duration = Number(record.detail?.minutes || 0);
        const endH = h + Math.floor(duration / 60);
        const endM = (m + (duration % 60)) % 60;
        endTime = `${String(endH % 24).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
      }

      const startMinutes = this.timeToMinutes(startTime);
      const endMinutes = this.timeToMinutes(endTime);

      const left = (startMinutes / (24 * 60)) * 100;
      const width = Math.min(
        ((endMinutes - startMinutes) / (24 * 60)) * 100,
        100 - left
      );

      return {
        left,
        width,
        label: `${startTime} - ${endTime}`,
      };
    });

    return {
      hasData: true,
      segments,
      totalText,
      compareText,
      trendColor,
    };
  },

  calculateDayMilkData(records) {
    const milkRecords = records.filter((r) => r.type === 'milk');

    if (milkRecords.length === 0) {
      return {
        hasData: false,
        hours: [],
        totalText: '总奶量 0ml',
        count: 0,
        countText: '',
        maxAmount: '0',
        compareText: '',
        trendColor: '#8A8A84',
      };
    }

    const totalMl = milkRecords.reduce((sum, r) => {
      if (r.detail?.milkType === "母乳") {
        return sum + 0;
      } else {
        return sum + Number(r.detail?.amount || 0);
      }
    }, 0);
    const totalText = `总奶量 ${totalMl}ml`;

    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdayMilkRecords = yesterdayRecords.filter((r) => r.type === 'milk');
    const yesterdayTotalMl = yesterdayMilkRecords.reduce((sum, r) => {
      if (r.detail?.milkType === "母乳") {
        return sum + 0;
      } else {
        return sum + Number(r.detail?.amount || 0);
      }
    }, 0);
    
    let compareText = '';
    let trendColor = '#8A8A84';
    const diffMl = totalMl - yesterdayTotalMl;
    
    if (yesterdayMilkRecords.length > 0) {
      if (diffMl > 0) {
        compareText = `比昨天多喝了${diffMl}ml`;
        trendColor = '#7FA77D';
      } else if (diffMl < 0) {
        compareText = `比昨天少喝了${Math.abs(diffMl)}ml`;
        trendColor = '#C58D7B';
      } else {
        compareText = '和昨天差不多';
      }
    }

    const hours = [6, 9, 12, 15, 18, 21].map((hour) => {
      const hourRecords = milkRecords.filter((r) => {
        const timeStr = storage.formatTime(r.timestamp);
        const h = parseInt(timeStr.split(':')[0]);
        return h >= hour && h < hour + 3;
      });
      const amount = hourRecords.reduce((sum, r) => {
        if (r.detail?.milkType === "母乳") {
          return sum + 0;
        } else {
          return sum + Number(r.detail?.amount || 0);
        }
      }, 0);
      return {
        hourLabel: String(hour).padStart(2, '0'),
        hour,
        amount,
        height: 0,
      };
    });

    const maxAmount = Math.max(...hours.map((h) => h.amount), 120);
    hours.forEach((h) => {
      h.height = Math.max((h.amount / maxAmount) * 100, 0);
    });

    const yTicks = [];
    const tickInterval = Math.ceil(maxAmount / 4);
    const roundedInterval = Math.ceil(tickInterval / 20) * 20;
    for (let i = 4; i >= 0; i--) {
      yTicks.push({
        value: roundedInterval * i,
        label: `${roundedInterval * i}ml`,
      });
    }

    return {
      hasData: true,
      hours,
      totalText,
      count: milkRecords.length,
      countText: `今天喝奶 ${milkRecords.length} 次`,
      maxAmount: String(maxAmount),
      yTicks,
      compareText,
      trendColor,
    };
  },

  calculateDayTempData(records) {
    const tempRecords = records.filter((r) => r.type === 'temperature');

    if (tempRecords.length === 0) {
      return {
        hasData: false,
        points: [],
        labels: [],
        avgText: '—℃',
        statusText: '',
        compareText: '',
        trendColor: '#8A8A84',
        yTicks: [
          { value: 38, label: '38℃' },
          { value: 37, label: '37℃' },
          { value: 36, label: '36℃' },
        ],
      };
    }

    const temps = tempRecords.map((r) => Number(r.detail?.temperature || 36.5));
    const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
    const avgText = `${avg.toFixed(1)}℃`;

    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdayTempRecords = yesterdayRecords.filter((r) => r.type === 'temperature');
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (yesterdayTempRecords.length > 0) {
      const yesterdayTemps = yesterdayTempRecords.map((r) => Number(r.detail?.temperature || 36.5));
      const yesterdayAvg = yesterdayTemps.reduce((a, b) => a + b, 0) / yesterdayTemps.length;
      const diffTemp = avg - yesterdayAvg;
      
      if (diffTemp > 0.2) {
        compareText = `比昨天高了${diffTemp.toFixed(1)}℃`;
        trendColor = '#C58D7B';
      } else if (diffTemp < -0.2) {
        compareText = `比昨天低了${Math.abs(diffTemp).toFixed(1)}℃`;
        trendColor = '#7FA77D';
      } else {
        compareText = '和昨天差不多';
      }
    }

    const sortedRecords = [...tempRecords].sort(
      (a, b) => a.timestamp - b.timestamp
    );
    
    const minTemp = 36;
    const maxTemp = 38;
    const tempRange = maxTemp - minTemp;
    
    const points = sortedRecords.map((record, index) => {
      const temp = Number(record.detail?.temperature || 36.5);
      const clampedTemp = Math.max(minTemp, Math.min(maxTemp, temp));
      
      const x = (index / Math.max(sortedRecords.length - 1, 1)) * 90 + 5;
      const y = ((clampedTemp - minTemp) / tempRange) * 100;

      return { x, y };
    });

    const labels = ['8:00', '12:00', '16:00'];

    return {
      hasData: true,
      points,
      labels,
      avgText,
      statusText: '今天体温稳定',
      compareText,
      trendColor,
      yTicks: [
        { value: 38, label: '38℃' },
        { value: 37, label: '37℃' },
        { value: 36, label: '36℃' },
      ],
    };
  },

  calculateDaySolidData(records) {
    const solidRecords = records.filter((r) => r.type === 'solid');

    if (solidRecords.length === 0) {
      return {
        hasData: false,
        items: [],
        countText: '今天 0 次',
        compareText: '',
        trendColor: '#8A8A84',
      };
    }

    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdaySolidRecords = yesterdayRecords.filter((r) => r.type === 'solid');
    let compareText = '';
    let trendColor = '#8A8A84';
    const diffCount = solidRecords.length - yesterdaySolidRecords.length;
    
    if (yesterdaySolidRecords.length > 0) {
      if (diffCount > 0) {
        compareText = `比昨天多吃了${diffCount}次`;
        trendColor = '#7FA77D';
      } else if (diffCount < 0) {
        compareText = `比昨天少吃了${Math.abs(diffCount)}次`;
        trendColor = '#C58D7B';
      } else {
        compareText = '和昨天差不多';
      }
    }

    const items = solidRecords
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((record) => ({
        time: storage.formatTime(record.timestamp),
        content: record.detail?.food || '辅食',
      }));

    return {
      hasData: true,
      items,
      countText: `今天 ${items.length} 次`,
      compareText,
      trendColor,
    };
  },

  calculateDayPoopData(records) {
    const poopRecords = records.filter((r) => r.type === 'poop');

    if (poopRecords.length === 0) {
      return {
        hasData: false,
        items: [],
        countText: '今天 0 次',
        compareText: '',
        trendColor: '#8A8A84',
      };
    }

    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdayPoopRecords = yesterdayRecords.filter((r) => r.type === 'poop');
    let compareText = '';
    let trendColor = '#8A8A84';
    const diffCount = poopRecords.length - yesterdayPoopRecords.length;
    
    if (yesterdayPoopRecords.length > 0) {
      if (diffCount > 0) {
        compareText = `比昨天多了${diffCount}次`;
        trendColor = '#7FA77D';
      } else if (diffCount < 0) {
        compareText = `比昨天少了${Math.abs(diffCount)}次`;
        trendColor = '#C58D7B';
      } else {
        compareText = '和昨天差不多';
      }
    }

    const items = poopRecords
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((record) => ({
        time: storage.formatTime(record.timestamp),
      }));

    return {
      hasData: true,
      items,
      countText: `今天 ${items.length} 次`,
      compareText,
      trendColor,
    };
  },

  calculateDayBathData(records) {
    const bathRecords = records.filter((r) => r.type === 'bath');

    if (bathRecords.length === 0) {
      return {
        hasData: false,
        isMultiple: false,
        bigNumber: '0',
        startTime: '',
        endTime: '',
        durationText: '0分钟',
        items: [],
        totalDuration: 0,
        count: 0,
        compareText: '',
        trendColor: '#8A8A84',
      };
    }

    const isMultiple = bathRecords.length >= 2;
    
    const items = bathRecords
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((record) => {
        const time = storage.formatTime(record.timestamp);
        const minutes = Number(record.detail?.minutes || 10);
        const type = record.detail?.type || '洗澡';
        return {
          time,
          type,
          minutes,
        };
      });
    
    const totalDuration = items.reduce((sum, item) => sum + item.minutes, 0);
    
    const yesterdayRecords = this.getYesterdayRecords();
    const yesterdayBathRecords = yesterdayRecords.filter((r) => r.type === 'bath');
    const yesterdayTotalDuration = yesterdayBathRecords.reduce(
      (sum, r) => sum + Number(r.detail?.minutes || 10),
      0
    );
    
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (yesterdayBathRecords.length > 0) {
      const diffMinutes = totalDuration - yesterdayTotalDuration;
      
      if (diffMinutes > 0) {
        compareText = `↑ 比昨天多 ${diffMinutes} 分钟`;
        trendColor = '#7FA77D';
      } else if (diffMinutes < 0) {
        compareText = `↓ 比昨天少 ${Math.abs(diffMinutes)} 分钟`;
        trendColor = '#C58D7B';
      } else {
        compareText = '和昨天差不多';
      }
    }

    let bigNumber = '';
    let startTime = '';
    let endTime = '';
    let durationText = '';
    
    if (!isMultiple) {
      const record = bathRecords[0];
      const minutes = Number(record.detail?.minutes || 10);
      bigNumber = `${minutes}`;
      durationText = `${minutes}分钟`;
      startTime = storage.formatTime(record.timestamp);
      endTime = record.detail?.endTime || '';

      if (!endTime) {
        const [h, m] = startTime.split(':').map(Number);
        const newM = (m + minutes) % 60;
        const newH = h + Math.floor((m + minutes) / 60);
        endTime = `${String(newH % 24).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
      }
    }

    return {
      hasData: true,
      isMultiple,
      bigNumber,
      startTime,
      endTime,
      durationText,
      items,
      totalDuration,
      count: items.length,
      compareText,
      trendColor,
    };
  },

  timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  },

  generateDaySummary(sleep, milk, temp, solid, poop, bath) {
    const hasData = [sleep, milk, temp, solid, poop, bath].filter(
      (d) => d.hasData
    ).length;

    if (hasData === 0) {
      return {
        main: '今天状态不错',
        sub: '开始记录来发现宝宝的一天',
      };
    }

    if (hasData >= 4) {
      return {
        main: '今天状态不错',
        sub: `今天共记录 ${hasData} 条日常数据`,
      };
    }

    return {
      main: '宝宝正在成长',
      sub: `今天共记录 ${hasData} 条日常数据`,
    };
  },

  generateLineSegments(points) {
    if (points.length < 2) return [];
    
    const segments = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      
      const x = p1.x;
      const y = p1.y;
      const dx = p2.x - x;
      const dy = p2.y - y;
      const width = Math.sqrt(dx * dx + dy * dy);
      
      const angle = Math.atan2(-dy, dx) * (180 / Math.PI);
      
      segments.push({
        x,
        y,
        width,
        angle
      });
    }
    
    return segments;
  },

  loadTrendStats() {
    const { startDate, endDate } = this.getDateRange();
    const { startDate: prevStart, endDate: prevEnd } = this.getPreviousRange(startDate, endDate);
    const records = storage.getRecords();
    
    const filteredRecords = records.filter((r) => {
      const recordDate = new Date(r.date);
      return recordDate >= startDate && recordDate <= endDate;
    });

    const sleepData = this.calculateSleepData(filteredRecords, startDate, endDate, prevStart, prevEnd);
    const milkData = this.calculateMilkData(filteredRecords, startDate, endDate, prevStart, prevEnd);
    const tempData = this.calculateTempData(filteredRecords, startDate, endDate, prevStart, prevEnd);
    const solidData = this.calculateSolidData(filteredRecords, startDate, endDate, prevStart, prevEnd);
    const poopData = this.calculatePoopData(filteredRecords, startDate, endDate, prevStart, prevEnd);
    const bathData = this.calculateBathData(filteredRecords, startDate, endDate, prevStart, prevEnd);

    const summary = this.generateSummary(sleepData, milkData, tempData, solidData);

    this.setData({
      sleepData,
      milkData,
      tempData,
      solidData,
      poopData,
      bathData,
      summaryMain: summary.main,
      summarySub: summary.sub,
    });
  },

  calculateSleepData(records, startDate, endDate, prevStart, prevEnd) {
    const sleepRecords = records.filter((r) => r.type === 'sleep');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(sleepRecords, 'sleep', startDate, endDate);
    const currentTotalHours = dailyData.reduce((sum, val) => sum + val, 0);
    const totalMinutes = currentTotalHours * 60;
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.round(totalMinutes % 60);
    const value = mins > 0 ? `${hours}h${mins}m` : `${hours}h`;

    const labels = this.generateLabels(dailyData.length);
    
    const maxSleep = Math.max(...dailyData);
    const maxValue = Math.max(Math.ceil(maxSleep), 1);
    const yTicks = this.generateYTicks(0, maxValue, 4, 'h');
    
    const points = this.generateChartPoints(dailyData, maxValue);

    const prevTotal = this.calculateTotalForRange(allRecords, 'sleep', prevStart, prevEnd);
    const currentTotal = currentTotalHours;
    const diff = currentTotal - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        const diffMinutes = Math.round(diff * 60);
        if (diff > 0) {
          trendText = `↑ +${diffMinutes}m`;
          compareText = `比上月多睡${diffMinutes}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diffMinutes}m`;
          compareText = `比上月少睡${Math.abs(diffMinutes)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        const diffMinutes = Math.round(diff * 60);
        if (diff > 0) {
          trendText = `↑ +${diffMinutes}m`;
          compareText = `比前30天多睡${diffMinutes}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diffMinutes}m`;
          compareText = `比前30天少睡${Math.abs(diffMinutes)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        const diffMinutes = Math.round(diff * 60);
        if (diff > 0) {
          trendText = `↑ +${diffMinutes}m`;
          compareText = `比之前多睡${diffMinutes}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diffMinutes}m`;
          compareText = `比之前少睡${Math.abs(diffMinutes)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        const diffMinutes = Math.round(diff * 60);
        if (diff > 0) {
          trendText = `↑ +${diffMinutes}m`;
          compareText = `比上周多睡${diffMinutes}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diffMinutes}m`;
          compareText = `比上周少睡${Math.abs(diffMinutes)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      points,
      lineSegments: this.generateLineSegments(points),
      maxValue: maxValue.toString() + 'h',
      yTicks,
      labels,
    };
  },

  calculateMilkData(records, startDate, endDate, prevStart, prevEnd) {
    const milkRecords = records.filter((r) => r.type === 'milk');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(milkRecords, 'milk', startDate, endDate);
    const currentTotalMl = dailyData.reduce((sum, val) => sum + val, 0);
    const value = `${Math.round(currentTotalMl)}ml`;

    const bars = this.generateBarChartData(dailyData);
    const labels = this.generateLabels(dailyData.length);
    
    const maxMilk = Math.max(...dailyData);
    const maxAmount = Math.max(Math.ceil(maxMilk / 100) * 100, 100);
    const yTicks = this.generateYTicks(0, maxAmount, 4, 'ml');

    const prevTotal = this.calculateTotalForRange(allRecords, 'milk', prevStart, prevEnd);
    const currentTotal = currentTotalMl;
    const diff = currentTotal - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}ml`;
          compareText = `比上月多喝${diff}ml`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}ml`;
          compareText = `比上月少喝${Math.abs(diff)}ml`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}ml`;
          compareText = `比前30天多喝${diff}ml`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}ml`;
          compareText = `比前30天少喝${Math.abs(diff)}ml`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}ml`;
          compareText = `比之前多喝${diff}ml`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}ml`;
          compareText = `比之前少喝${Math.abs(diff)}ml`;
          trendColor = '#C58D7B';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}ml`;
          compareText = `比上周多喝${diff}ml`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}ml`;
          compareText = `比上周少喝${Math.abs(diff)}ml`;
          trendColor = '#C58D7B';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      bars,
      maxAmount: maxAmount.toString(),
      yTicks: yTicks,
      labels,
    };
  },

  calculateTempData(records, startDate, endDate, prevStart, prevEnd) {
    const tempRecords = records.filter((r) => r.type === 'temperature');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(tempRecords, 'temperature', startDate, endDate);
    const avg = dailyData.length > 0 ? dailyData.reduce((a, b) => a + b, 0) / dailyData.length : 36.5;
    const value = `${avg.toFixed(1)}℃`;

    const labels = this.generateLabels(dailyData.length);
    
    const yTicks = [
      { value: 38, label: '38℃' },
      { value: 37.5, label: '37.5℃' },
      { value: 37, label: '37℃' },
      { value: 36.5, label: '36.5℃' },
      { value: 36, label: '36℃' }
    ];
    
    const points = this.generateChartPoints(dailyData, 38);

    const prevTotal = this.calculateTotalForRange(allRecords, 'temperature', prevStart, prevEnd);
    const diff = avg - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        if (diff > 0.2) {
          trendText = `↑ +${diff.toFixed(1)}℃`;
          compareText = `比上月高${diff.toFixed(1)}℃`;
          trendColor = '#C58D7B';
        } else if (diff < -0.2) {
          trendText = `↓ ${diff.toFixed(1)}℃`;
          compareText = `比上月低${Math.abs(diff).toFixed(1)}℃`;
          trendColor = '#7FA77D';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        if (diff > 0.2) {
          trendText = `↑ +${diff.toFixed(1)}℃`;
          compareText = `比前30天高${diff.toFixed(1)}℃`;
          trendColor = '#C58D7B';
        } else if (diff < -0.2) {
          trendText = `↓ ${diff.toFixed(1)}℃`;
          compareText = `比前30天低${Math.abs(diff).toFixed(1)}℃`;
          trendColor = '#7FA77D';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        if (diff > 0.2) {
          trendText = `↑ +${diff.toFixed(1)}℃`;
          compareText = `比之前高${diff.toFixed(1)}℃`;
          trendColor = '#C58D7B';
        } else if (diff < -0.2) {
          trendText = `↓ ${diff.toFixed(1)}℃`;
          compareText = `比之前低${Math.abs(diff).toFixed(1)}℃`;
          trendColor = '#7FA77D';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        if (diff > 0.2) {
          trendText = `↑ +${diff.toFixed(1)}℃`;
          compareText = `比上周高${diff.toFixed(1)}℃`;
          trendColor = '#C58D7B';
        } else if (diff < -0.2) {
          trendText = `↓ ${diff.toFixed(1)}℃`;
          compareText = `比上周低${Math.abs(diff).toFixed(1)}℃`;
          trendColor = '#7FA77D';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      points,
      lineSegments: this.generateLineSegments(points),
      yTicks: yTicks,
      labels,
    };
  },

  calculateSolidData(records, startDate, endDate, prevStart, prevEnd) {
    const solidRecords = records.filter((r) => r.type === 'solid');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(solidRecords, 'solid', startDate, endDate);
    const currentTotal = dailyData.reduce((sum, val) => sum + val, 0);
    const value = `${Math.round(currentTotal)}次`;

    const labels = this.generateLabels(dailyData.length);
    
    const maxSolid = Math.max(...dailyData);
    const maxValue = Math.max(Math.ceil(maxSolid), 1);
    const yTicks = this.generateYTicks(0, maxValue, 5, '次');
    
    const points = this.generateChartPoints(dailyData, maxValue);

    const prevTotal = this.calculateTotalForRange(allRecords, 'solid', prevStart, prevEnd);
    const diff = currentTotal - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比上月多吃${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比上月少吃${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比前30天多吃${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比前30天少吃${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比之前多吃${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比之前少吃${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比上周多吃${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比上周少吃${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      points,
      lineSegments: this.generateLineSegments(points),
      maxCount: maxValue.toString(),
      yTicks: yTicks,
      labels,
    };
  },

  calculatePoopData(records, startDate, endDate, prevStart, prevEnd) {
    const poopRecords = records.filter((r) => r.type === 'poop');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(poopRecords, 'poop', startDate, endDate);
    const currentTotal = dailyData.reduce((sum, val) => sum + val, 0);
    const value = `${Math.round(currentTotal)}次`;

    const labels = this.generateLabels(dailyData.length);
    
    const maxPoop = Math.max(...dailyData);
    const maxValue = Math.max(Math.ceil(maxPoop), 1);
    const yTicks = this.generateYTicks(0, maxValue, 5, '次');
    
    const points = this.generateChartPoints(dailyData, maxValue);

    const prevTotal = this.calculateTotalForRange(allRecords, 'poop', prevStart, prevEnd);
    const diff = currentTotal - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比上月多拉${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比上月少拉${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比前30天多拉${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比前30天少拉${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比之前多拉${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比之前少拉${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}次`;
          compareText = `比上周多拉${diff}次`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}次`;
          compareText = `比上周少拉${Math.abs(diff)}次`;
          trendColor = '#C58D7B';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      points,
      lineSegments: this.generateLineSegments(points),
      maxCount: maxValue.toString(),
      yTicks: yTicks,
      labels,
    };
  },

  calculateBathData(records, startDate, endDate, prevStart, prevEnd) {
    const bathRecords = records.filter((r) => r.type === 'bath');
    const allRecords = storage.getRecords();

    const dailyData = this.getDailyData(bathRecords, 'bath', startDate, endDate);
    
    const currentTotalMinutes = dailyData.reduce((sum, val) => sum + val, 0);
    const value = `${Math.round(currentTotalMinutes)}分钟`;
    
    const labels = this.generateLabels(dailyData.length);
    
    const maxBath = Math.max(...dailyData);
    const maxValue = Math.max(Math.ceil(maxBath / 10) * 10, 10);
    const yTicks = this.generateYTicks(0, maxValue, 5, '分钟');

    const points = this.generateChartPoints(dailyData, maxValue);

    const prevTotal = this.calculateTotalForRange(allRecords, 'bath', prevStart, prevEnd);
    const diff = currentTotalMinutes - prevTotal;
    
    let trendText = '稳定';
    let compareText = '';
    let trendColor = '#8A8A84';
    
    if (this.data.selectedDateRange === 'month' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      compareText = '跟上一月差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}分钟`;
          compareText = `比上月多洗${diff}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}分钟`;
          compareText = `比上月少洗${Math.abs(diff)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === '30days' || (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'week')) {
      compareText = '跟前30天差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}分钟`;
          compareText = `比前30天多洗${diff}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}分钟`;
          compareText = `比前30天少洗${Math.abs(diff)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else if (this.data.selectedDateRange === 'custom') {
      compareText = '跟之前差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}分钟`;
          compareText = `比之前多洗${diff}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}分钟`;
          compareText = `比之前少洗${Math.abs(diff)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    } else {
      compareText = '跟上一周差不多';
      if (prevTotal > 0) {
        if (diff > 0) {
          trendText = `↑ +${diff}分钟`;
          compareText = `比上周多洗${diff}分钟`;
          trendColor = '#7FA77D';
        } else if (diff < 0) {
          trendText = `↓ ${diff}分钟`;
          compareText = `比上周少洗${Math.abs(diff)}分钟`;
          trendColor = '#C58D7B';
        }
      }
    }

    return {
      hasData: true,
      value,
      trendText,
      trendColor,
      compareText,
      points,
      lineSegments: this.generateLineSegments(points),
      maxValue: maxValue.toString(),
      yTicks: yTicks,
      labels,
    };
  },

  getDailyData(records, type, customStartDate, customEndDate) {
    const { startDate, endDate } = customStartDate ? 
      { startDate: customStartDate, endDate: customEndDate } : 
      this.getDateRange();
    const data = [];

    if (this.data.selectedDateRange === 'month' || 
        (this.data.selectedDateRange === 'custom' && this.data.timeRange === 'month')) {
      const weeks = 4;
      
      for (let weekIndex = 0; weekIndex < weeks; weekIndex++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(startDate.getDate() + weekIndex * 7);
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        
        const actualWeekStart = weekStart < startDate ? startDate : weekStart;
        const actualWeekEnd = weekEnd > endDate ? endDate : weekEnd;
        
        let weekValue = 0;
        let weekTemperatures = [];
        
        for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
          const currentDate = new Date(actualWeekStart);
          currentDate.setDate(actualWeekStart.getDate() + dayOffset);
          
          if (currentDate > actualWeekEnd) {
            break;
          }
          
          const dateStr = storage.formatDate(currentDate);
          const dayRecords = records.filter((r) => r.date === dateStr);
          
          if (type === 'sleep') {
            const totalMinutes = dayRecords.reduce(
              (sum, r) => sum + Number(r.detail?.minutes || 0),
              0
            );
            weekValue += totalMinutes / 60;
          } else if (type === 'milk') {
            const dayMilk = dayRecords.reduce((sum, r) => {
              const milkType = r.detail?.milkType;
              const amount = Number(r.detail?.amount || 0);
              
              if (milkType === "母乳") {
                return sum + 0;
              } else {
                return sum + amount;
              }
            }, 0);
            weekValue += dayMilk;
          } else if (type === 'temperature') {
            dayRecords.forEach(r => {
              weekTemperatures.push(Number(r.detail?.temperature || 36.5));
            });
          } else if (type === 'solid') {
            weekValue += dayRecords.length;
          } else if (type === 'poop') {
            weekValue += dayRecords.length;
          } else if (type === 'bath') {
            const totalMinutes = dayRecords.reduce(
              (sum, r) => sum + Number(r.detail?.minutes || 0),
              0
            );
            weekValue += totalMinutes;
          }
        }
        
        if (type === 'temperature') {
          if (weekTemperatures.length > 0) {
            weekValue = weekTemperatures.reduce((a, b) => a + b, 0) / weekTemperatures.length;
          } else {
            weekValue = 36.5;
          }
        }
        
        data.push(weekValue);
      }
    } else {
      const isWeekBased = this.data.selectedDateRange === '30days';
      
      if (isWeekBased) {
        const weeks = 4;
        
        for (let weekIndex = 0; weekIndex < weeks; weekIndex++) {
          const weekStart = new Date(startDate);
          weekStart.setDate(startDate.getDate() + weekIndex * 7);
          
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          weekEnd.setHours(23, 59, 59, 999);
          
          const actualWeekStart = weekStart < startDate ? startDate : weekStart;
          const actualWeekEnd = weekEnd > endDate ? endDate : weekEnd;
          
          let weekValue = 0;
          let weekTemperatures = [];
          
          for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
            const currentDate = new Date(actualWeekStart);
            currentDate.setDate(actualWeekStart.getDate() + dayOffset);
            
            if (currentDate > actualWeekEnd) {
              break;
            }
            
            const dateStr = storage.formatDate(currentDate);
            const dayRecords = records.filter((r) => r.date === dateStr);
            
            if (type === 'sleep') {
              const totalMinutes = dayRecords.reduce(
                (sum, r) => sum + Number(r.detail?.minutes || 0),
                0
              );
              weekValue += totalMinutes / 60;
            } else if (type === 'milk') {
              const dayMilk = dayRecords.reduce((sum, r) => {
                const milkType = r.detail?.milkType;
                const amount = Number(r.detail?.amount || 0);
                
                if (milkType === "母乳") {
                  return sum + 0;
                } else {
                  return sum + amount;
                }
              }, 0);
              weekValue += dayMilk;
            } else if (type === 'temperature') {
              dayRecords.forEach(r => {
                weekTemperatures.push(Number(r.detail?.temperature || 36.5));
              });
            } else if (type === 'solid') {
              weekValue += dayRecords.length;
            } else if (type === 'poop') {
              weekValue += dayRecords.length;
            } else if (type === 'bath') {
              const totalMinutes = dayRecords.reduce(
                (sum, r) => sum + Number(r.detail?.minutes || 0),
                0
              );
              weekValue += totalMinutes;
            }
          }
          
          if (type === 'temperature') {
            if (weekTemperatures.length > 0) {
              weekValue = weekTemperatures.reduce((a, b) => a + b, 0) / weekTemperatures.length;
            } else {
              weekValue = 36.5;
            }
          }
          
          data.push(weekValue);
        }
        
        return data;
      } else {
        let days;
        
        if (this.data.selectedDateRange === 'custom') {
          const diffTime = endDate - startDate;
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          days = diffDays + 1;
        } else if (this.data.selectedDateRange === '7days') {
          const diffTime = endDate - startDate;
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          days = Math.min(diffDays + 1, 7);
        } else if (this.data.selectedDateRange === 'day' || this.data.selectedDateRange === 'today' || this.data.selectedDateRange === 'yesterday') {
          days = 1;
        } else if (this.data.selectedDateRange === 'week') {
          const diffTime = endDate - startDate;
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          days = diffDays + 1;
        } else {
          const diffTime = endDate - startDate;
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
          days = Math.min(diffDays + 1, 7);
        }

        for (let i = 0; i < days; i++) {
          const currentDate = new Date(startDate);
          currentDate.setDate(startDate.getDate() + i);
          const dateStr = storage.formatDate(currentDate);

          const dayRecords = records.filter((r) => r.date === dateStr);
          let value = 0;

          if (type === 'sleep') {
            const totalMinutes = dayRecords.reduce(
              (sum, r) => sum + Number(r.detail?.minutes || 0),
              0
            );
            value = totalMinutes / 60;
          } else if (type === 'milk') {
            value = dayRecords.reduce((sum, r) => {
              const milkType = r.detail?.milkType;
              const amount = Number(r.detail?.amount || 0);
              
              if (milkType === "母乳") {
                return sum + 0;
              } else {
                return sum + amount;
              }
            }, 0);
          } else if (type === 'temperature') {
            value = dayRecords.length > 0 ? dayRecords[dayRecords.length - 1].detail?.temperature || 36.5 : 36.5;
          } else if (type === 'solid') {
            value = dayRecords.length;
          } else if (type === 'poop') {
            value = dayRecords.length;
          } else if (type === 'bath') {
            value = dayRecords.reduce(
              (sum, r) => sum + Number(r.detail?.minutes || 0),
              0
            );
          }

          data.push(value);
        }
      }
    }

    return data;
  },

  calculateTotalForRange(records, type, startDate, endDate) {
    if (type === 'temperature') {
      const tempRecords = records.filter((r) => r.type === 'temperature');
      if (tempRecords.length === 0) {
        return 36.5;
      }
      const temps = tempRecords.map((r) => Number(r.detail?.temperature || 36.5));
      return temps.reduce((a, b) => a + b, 0) / temps.length;
    }
    
    const dailyData = this.getDailyData(records, type, startDate, endDate);
    return dailyData.reduce((sum, val) => sum + val, 0);
  },

  generateChartPoints(data, yMax) {
    const maxValue = yMax !== undefined ? yMax : Math.max(...data, 1);
    
    const points = data.map((value, index) => {
      const total = data.length;
      let x = 0;
      if (total > 0) {
        const segmentWidth = 100 / total;
        x = (index * segmentWidth) + (segmentWidth / 2);
      }
      const y = (value / maxValue) * 84 + 8;
      return { x, y };
    });
    
    return points;
  },

  generateBarChartData(data) {
    const maxValue = Math.max(...data, 1);
    
    const bars = data.map((value) => {
      const height = Math.max((value / maxValue) * 100, 0);
      return { height };
    });
    
    return bars;
  },

  generateLabels(count, customStartDate) {
    const isMonthWeekView = this.data.selectedDateRange === 'month' || 
                          this.data.selectedDateRange === '30days';
    
    if (isMonthWeekView) {
      const weekLabels = [];
      for (let i = 0; i < count; i++) {
        weekLabels.push(`第${i + 1}周`);
      }
      return weekLabels;
    }
    
    if (this.data.selectedDateRange === 'custom') {
      const { startDate } = this.getDateRange();
      const labels = [];
      
      for (let i = 0; i < count; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        const dateStr = storage.formatDate(currentDate);
        labels.push(dateStr);
      }
      return labels;
    }
    
    if (this.data.timeRange === 'day') {
      const { startDate } = this.getDateRange();
      const dateStr = storage.formatDate(startDate);
      return [dateStr];
    }
    
    if (this.data.selectedDateRange === 'week') {
      const days = ['一', '二', '三', '四', '五', '六', '日'];
      const { startDate } = this.getDateRange();
      const labels = [];
      
      for (let i = 0; i < count; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        const dayOfWeek = currentDate.getDay();
        const dayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        labels.push(`周${days[dayIndex]}`);
      }
      return labels;
    }
    
    const days = ['一', '二', '三', '四', '五', '六', '日'];
    const startDate = customStartDate || this.getDateRange().startDate;
    const labels = [];
    
    for (let i = 0; i < count; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const dayOfWeek = currentDate.getDay();
      const dayIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      labels.push(`周${days[dayIndex]}`);
    }
    return labels;
  },

  generateYTicks(min, max, count, suffix = '') {
    const ticks = [];
    const step = (max - min) / (count - 1);
    for (let i = 0; i < count; i++) {
      const value = max - step * i;
      ticks.push({
        value: value,
        label: `${Math.round(value)}${suffix}`
      });
    }
    return ticks;
  },

  generateSummary(sleepData, milkData, tempData, solidData) {
    const hasData = [sleepData, milkData, tempData, solidData].filter(
      (d) => d.hasData
    ).length;

    if (hasData === 0) {
      return {
        main: '还没有足够的记录',
        sub: '继续记录来发现宝宝的规律',
      };
    }

    if (hasData >= 3) {
      return {
        main: '宝宝状态越来越好',
        sub: '最近睡眠和辅食都在增长',
      };
    }

    return {
      main: '宝宝正在成长',
      sub: '继续记录来发现更多规律',
    };
  }
});
