import React from 'react';
import { connect } from 'react-redux';
import GuideView from '../GuideView';

const ReportView = (props) => {
  return <GuideView {...props} isReport={true} />;
};

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps)(ReportView);