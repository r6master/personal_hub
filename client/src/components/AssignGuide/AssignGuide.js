import React, { Component } from 'react';
import { connect } from 'react-redux';
import requireAdmin from '../../utils/requireAdmin';
import {
  fetchAssignableGuideList,
  resetAssignableGuideList,
} from '../../actions';

class AssignGuide extends Component {
  componentDidMount() {
    this.props.fetchAssignableGuideList({ page: 0, limit: 10 });
  }

  componentWillUnmount() {
    this.props.resetAssignableGuideList();
  }

  render() {
    console.log(this.props.assignable_guides);
    return <h1>Assign Guide</h1>;
  }
}

const mapStateToProps = ({ assignable_guides }) => {
  return { assignable_guides };
};

export default requireAdmin(
  connect(mapStateToProps, {
    fetchAssignableGuideList,
    resetAssignableGuideList,
  })(AssignGuide)
);
