import React from 'react';
import { Link } from 'react-router-dom';
import { ReactSVG } from 'react-svg';
import { Tooltip } from 'antd';
import styles from './Sidebar.module.css';

const SidebarItem = ({
  featureId,
  featureName,
  handleClick,
  iconName,
  selectedMenu,
  url,
}) => {
  return (
    <Tooltip key={featureId} title={featureName} placement='right'>
      <Link
        to={url}
        className={styles.SVGIconContainer}
        onClick={() => handleClick(featureName, featureId)}
      >
        <ReactSVG
          className={`${styles.SVGIcon} ${
            selectedMenu === featureName ? styles.ActiveSVGIcon : ''
          }`}
          src={`/icon/${iconName}`}
        />
      </Link>
    </Tooltip>
  );
};

export default SidebarItem;
