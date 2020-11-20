import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Progress, Typography } from 'antd';
import {
  fetchCompanyList,
  fetchSystemUsageData,
  resetSystemUsageData,
} from '../../actions';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import withAuth from '../../hocs/withAuth';
import styles from './Usage.module.css';

const { Text } = Typography;

const Usage = () => {
  const dispatch = useDispatch();

  const companyList = useSelector(state => state.companies.data);
  const currentUser = useSelector(state => state.current_user.data);
  const systemUsage = useSelector(state => state.system_usage.data);

  const handleSelect = id => dispatch(fetchSystemUsageData(id, null));
  const renderLoader = () => <Loader delay={1000} height='100%' tip='' />;
  const renderContent = () => (
    <React.Fragment>
      <CompanyFilterDropdown
        companyList={companyList}
        onSelect={handleSelect}
      />
      {Object.keys(systemUsage).map((item, index) => {
        const getLabel = () => {
          if (item === 'count_guide') {
            return `Guide: ${systemUsage[item]}`;
          } else if (item === 'count_user') {
            return `User: ${systemUsage[item]}`;
          } else {
            return `Storage: ${(
              systemUsage.count_storage /
              (1024 * 1024)
            ).toFixed(2)} mb`;
          }
        };
        const getPercentage = () => {
          if (item === 'count_guide') {
            return (systemUsage[item] / 100) * 100;
          } else if (item === 'count_user') {
            return systemUsage[item] ? 100 : 0;
          } else {
            return (systemUsage[item] / 100000000) * 100;
          }
        };
        return (
          <div className={styles.ProgressContainer} key={index}>
            <Text strong>{getLabel()}</Text>
            <Progress
              percent={getPercentage()}
              format={percent =>
                item === 'count_user' ? null : `${percent.toFixed(0)}%`
              }
              status='normal'
              strokeColor='#1890ff'
              strokeWidth={40}
            />
          </div>
        );
      })}
    </React.Fragment>
  );

  useEffect(() => {
    async function fetchData() {
      if (!currentUser) return;
      if (currentUser.is_system_admin) {
        const request = await dispatch(fetchCompanyList());
        if (request.length > 0) {
          await dispatch(fetchSystemUsageData(request[0].id, null));
        }
      } else if (currentUser.is_company_admin) {
        await dispatch(fetchSystemUsageData(currentUser.company_id, null));
      } else {
        await dispatch(fetchSystemUsageData(null, currentUser.id));
      }
    }
    fetchData();
    return () => dispatch(resetSystemUsageData());
  }, [dispatch, currentUser]);

  return (
    <div className={styles.Container}>
      {currentUser.is_system_admin && !companyList.length
        ? renderLoader()
        : renderContent()}
    </div>
  );
};

export default withAuth(Usage);
