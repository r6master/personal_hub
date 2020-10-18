import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { addDays, startOfWeek, endOfWeek } from 'date-fns';
import { DatePicker, Result } from 'antd';
import {
  fetchDailyProgress,
  fetchDailyReports,
  resetDailyProgress,
  resetDailyReports,
} from '../../actions';
import CompanyFilter from '../CompanyFilterDropdown';
import withAdmin from '../../hocs/withAdmin';
import styles from './AnalyticsSummary.module.css';

const { WeekPicker } = DatePicker;

class AnalyticsSummary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyId: null,
      isVisible: false,
      thisWeekStartDate: startOfWeek(new Date()),
      thisWeekEndDate: endOfWeek(new Date()),
    };
    this.onChange = this.onChange.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    this.setState(
      {
        companyId:
          is_system_admin && this.props.filtered_company_id
            ? this.props.filtered_company_id
            : company_id,
      },
      () => {
        const data = {
          company_id: this.state.companyId,
          tw_start_date: this.state.thisWeekStartDate.toLocaleDateString(),
          tw_end_date: this.state.thisWeekEndDate.toLocaleDateString(),
          lw_start_date: startOfWeek(
            addDays(this.state.thisWeekStartDate, -7)
          ).toLocaleDateString(),
          lw_end_date: endOfWeek(
            addDays(this.state.thisWeekEndDate, -7)
          ).toLocaleDateString(),
        };
        this.props.fetchDailyProgress(data);
        this.props.fetchDailyReports(data);
      }
    );
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.filtered_company_id &&
      prevProps.filtered_company_id !== this.props.filtered_company_id
    ) {
      this.setState({ companyId: this.props.filtered_company_id }, () => {
        const data = {
          company_id: this.state.companyId,
          tw_start_date: this.state.thisWeekStartDate.toLocaleDateString(),
          tw_end_date: this.state.thisWeekEndDate.toLocaleDateString(),
          lw_start_date: startOfWeek(
            addDays(this.state.thisWeekStartDate, -7)
          ).toLocaleDateString(),
          lw_end_date: endOfWeek(
            addDays(this.state.thisWeekEndDate, -7)
          ).toLocaleDateString(),
        };
        this.props.fetchDailyProgress(data);
        this.props.fetchDailyReports(data);
      });
    }
  }

  componentWillUnmount() {
    this.props.resetDailyProgress();
    this.props.resetDailyReports();
  }

  onChange(dateString) {
    const thisWeekStartDate = startOfWeek(new Date(dateString));
    const thisWeekEndDate = endOfWeek(new Date(dateString));
    const lastWeekStartDate = startOfWeek(addDays(thisWeekStartDate, -7));
    const lastWeekEndDate = endOfWeek(addDays(thisWeekEndDate, -7));
    this.setState({ thisWeekStartDate, thisWeekEndDate });
    const data = {
      company_id: this.state.companyId,
      tw_start_date: thisWeekStartDate.toLocaleDateString(),
      tw_end_date: thisWeekEndDate.toLocaleDateString(),
      lw_start_date: lastWeekStartDate.toLocaleDateString(),
      lw_end_date: lastWeekEndDate.toLocaleDateString(),
    };
    this.props.fetchDailyProgress(data);
    this.props.fetchDailyReports(data);
  }

  renderLineCharts() {
    const lineCharts = [
      {
        title: 'Daily report status',
        data: this.props.daily_reports.data,
        thisWeekLineDataKey: 'tw_count',
        lastWeekLineDataKey: 'lw_count',
        xAxisDataKey: 'tw_date_string',
        isPercentage: false,
      },
      {
        title: 'Daily progress',
        data: this.props.daily_progress.data,
        thisWeekLineDataKey: 'tw_answered_task',
        lastWeekLineDataKey: 'lw_answered_task',
        xAxisDataKey: 'tw_date_string',
        isPercentage: true,
      },
    ];
    return lineCharts.map(
      (
        {
          title,
          data,
          thisWeekLineDataKey,
          lastWeekLineDataKey,
          isPercentage,
          xAxisDataKey,
        },
        index
      ) => (
        <div className={styles.LineChartContainer} key={index}>
          <p>{title}</p>
          <ResponsiveContainer>
            <LineChart
              data={data}
              margin={
                this.props.current_user.data.is_system_admin
                  ? { right: 50, left: 30 }
                  : { top: 30, right: 50, left: 30, bottom: 30 }
              }
            >
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey={xAxisDataKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type='monotone'
                dataKey={thisWeekLineDataKey}
                stroke='#1890ff'
                name={isPercentage ? 'This Week (%)' : 'This Week'}
              />
              <Line
                type='monotone'
                dataKey={lastWeekLineDataKey}
                stroke='#202020'
                strokeDasharray='5 5'
                name={isPercentage ? 'Last Week (%)' : 'Last Week'}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )
    );
  }

  render() {
    if (
      !this.props.current_user.data.is_system_admin &&
      !this.props.current_user.data.permissions.includes(
        'c7760268-3396-48d4-8229-f876e3b46da0'
      )
    ) {
      return (
        <Result
          status='warning'
          title='Access Denied'
          subTitle='You do not have permission to view the analytics summary'
        />
      );
    }

    return (
      <div className={styles.Container}>
        <CompanyFilter />
        {this.renderLineCharts()}
        <div className={styles.CalendarContainer}>
          <span>
            {this.state.thisWeekStartDate.toLocaleDateString()} ~{' '}
            {this.state.thisWeekEndDate.toLocaleDateString()}
          </span>
          <WeekPicker
            allowClear={false}
            className={styles.Calendar}
            format='L'
            placeholder={new Date().toLocaleDateString()}
            onChange={(_date, dateString) => this.onChange(dateString)}
          />
        </div>
      </div>
    );
  }
}

function mapStateToProps({
  current_user,
  daily_progress,
  daily_reports,
  filtered_company_id,
}) {
  return {
    current_user,
    daily_progress,
    daily_reports,
    filtered_company_id,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchDailyProgress,
    fetchDailyReports,
    resetDailyProgress,
    resetDailyReports,
  })(AnalyticsSummary)
);
