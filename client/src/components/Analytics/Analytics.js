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
import { DateRange } from 'react-date-range';
import { Button, Modal, Result } from 'antd';
import {
  fetchDailyProgress,
  fetchDailyReports,
  resetDailyProgress,
  resetDailyReports,
} from '../../actions';
import CompanyFilter from '../CompanyFilterDropdown';
import styles from './Analytics.module.css';

const cancelButtonProps = { icon: 'close' };
const okButtonProps = { icon: 'check' };

const data = [
  {
    name: 'Page A',
    uv: 4000,
    pv: 2400,
    amt: 2400,
  },
  {
    name: 'Page B',
    uv: 3000,
    pv: 1398,
    amt: 2210,
  },
  {
    name: 'Page C',
    uv: 2000,
    pv: 9800,
    amt: 2290,
  },
  {
    name: 'Page D',
    uv: 2780,
    pv: 3908,
    amt: 2000,
  },
  {
    name: 'Page E',
    uv: 1890,
    pv: 4800,
    amt: 2181,
  },
  {
    name: 'Page F',
    uv: 2390,
    pv: 3800,
    amt: 2500,
  },
  {
    name: 'Page G',
    uv: 3490,
    pv: 4300,
    amt: 2100,
  },
];

class Analytics extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isVisible: false,
      ranges: {
        startDate: new Date(),
        endDate: new Date(),
        key: 'selection',
      },
    };
    this.onChange = this.onChange.bind(this);
    this.onClose = this.onClose.bind(this);
    this.onOpen = this.onOpen.bind(this);
    this.onOk = this.onOk.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin && this.props.filtered_company_id) {
      this.props.fetchDailyProgress(this.props.filtered_company_id);
      this.props.fetchDailyReports(this.props.filtered_company_id);
    } else {
      this.props.fetchDailyProgress(company_id);
      this.props.fetchDailyReports(company_id);
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company_id !== this.props.filtered_company_id) {
      const data = {
        company_id: this.props.filtered_company_id,
        start_date: this.state.ranges.startDate.toISOString(),
        end_date: this.state.ranges.endDate.toISOString(),
      };
      this.props.fetchDailyProgress(data);
      this.props.fetchDailyReports(data);
    }
  }

  componentWillUnmount() {
    this.props.resetDailyProgress();
    this.props.resetDailyReports();
  }

  onChange(item) {
    this.setState({ ranges: item.selection });
  }

  onClose() {
    this.setState({ isVisible: false });
  }

  onOpen() {
    this.setState({ isVisible: true });
  }

  onOk() {
    const { startDate, endDate } = this.state.ranges;
    const { company_id, is_system_admin } = this.props.current_user.data;
    const data = {
      company_id:
        is_system_admin && this.props.filtered_company_id
          ? this.props.filtered_company_id
          : company_id,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
    };

    if (is_system_admin && this.props.filtered_company_id) {
      this.props.fetchDailyProgress(data);
      this.props.fetchDailyReports(data);
    } else {
      this.props.fetchDailyProgress(data);
      this.props.fetchDailyReports(data);
    }

    this.onClose();
  }

  render() {
    console.log('REPORTS: ', this.props.daily_reports);
    console.log('PROGRESS: ', this.props.daily_progress);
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
      <React.Fragment>
        <CompanyFilter />
        <div className={styles.LineChartContainer}>
          <ResponsiveContainer>
            <LineChart data={data} margin={{ right: 30, left: 30 }}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='name' />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type='monotone' dataKey='pv' stroke='#1890ff' />
              <Line
                type='monotone'
                dataKey='uv'
                stroke='#202020'
                strokeDasharray='5 5'
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <Button
          className={styles.CalendarBtn}
          icon='calendar'
          shape='circle'
          size='large'
          onClick={this.onOpen}
        />
        <Modal
          cancelText='Close'
          okText='Select'
          cancelButtonProps={cancelButtonProps}
          okButtonProps={okButtonProps}
          closable={false}
          visible={this.state.isVisible}
          onCancel={this.onClose}
          onOk={this.onOk}
        >
          <DateRange ranges={[this.state.ranges]} onChange={this.onChange} />
        </Modal>
      </React.Fragment>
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

export default connect(mapStateToProps, {
  fetchDailyProgress,
  fetchDailyReports,
  resetDailyProgress,
  resetDailyReports,
})(Analytics);
