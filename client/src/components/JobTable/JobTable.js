import React, { Component } from 'react';
import { connect } from 'react-redux';
import { fetchJobList } from '../../actions';

class JobTable extends Component {
  componentDidMount() {
    this.props.fetchJobList();
  }

  render() {
    console.log(this.props.job_list)
    return (
      <div>
        <h1>Job Table</h1>
      </div>
    );
  }
}

function mapStateToProps({ job_list }) {
  return {
    job_list
  }
}

export default connect(mapStateToProps, { fetchJobList })(JobTable);