import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Progress, Typography } from 'antd';
import { fetchSystemUsageData, resetSystemUsageData } from '../../actions';
import styles from './Usage.module.css';

const { Text } = Typography;

const ProfileUsage = () => {
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.current_user.data);
  const systemUsage = useSelector(state => state.system_usage.data);
  useEffect(() => {
    async function fetchData() {
      if (!currentUser) return;
      await dispatch(fetchSystemUsageData(null, currentUser.id));
    }
    fetchData();
    return () => dispatch(resetSystemUsageData());
  }, [dispatch, currentUser]);

  return (
    <div className={styles.Container}>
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
    </div>
  );
};

export default ProfileUsage;
