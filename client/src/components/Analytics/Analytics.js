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
import { startOfWeek, endOfWeek } from 'date-fns';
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

class Analytics extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyId: null,
      isVisible: false,
      ranges: {
        startDate: startOfWeek(new Date()),
        endDate: endOfWeek(new Date()),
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
          start_date: this.state.ranges.startDate.toLocaleDateString(),
          end_date: this.state.ranges.endDate.toLocaleDateString(),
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
      const data = {
        company_id: this.props.filtered_company_id,
        start_date: this.state.ranges.startDate.toLocaleDateString(),
        end_date: this.state.ranges.endDate.toLocaleDateString(),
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
    const data = {
      company_id: this.state.companyId,
      start_date: this.state.ranges.startDate.toLocaleDateString(),
      end_date: this.state.ranges.endDate.toLocaleDateString(),
    };
    this.props.fetchDailyProgress(data);
    this.props.fetchDailyReports(data);
    this.onClose();
  }

  renderLineCharts() {
    const lineCharts = [
      {
        title: 'Daily report status',
        data: this.props.daily_reports.data,
        lineDataKey: 'count',
        xAxisDataKey: 'date_string',
      },
      {
        title: 'Daily progress',
        data: this.props.daily_progress.data,
        lineDataKey: 'answered_task',
        xAxisDataKey: 'date_string',
      },
    ];
    return lineCharts.map(
      ({ title, data, lineDataKey, xAxisDataKey }, index) => (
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
                dataKey={lineDataKey}
                stroke='#1890ff'
                name='This Week'
              />
              {/* <Line
            type='monotone'
            dataKey='uv'
            stroke='#202020'
            strokeDasharray='5 5'
          /> */}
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
      <React.Fragment>
        <CompanyFilter />
        {this.renderLineCharts()}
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
