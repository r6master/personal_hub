import React, { Component } from 'react';
import { connect } from 'react-redux';
import Loader from '../Loader';
import { fetchJobList, fetchJobData } from '../../actions';

class JobView extends Component {
  state = {
    isFetching: false
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const jobList = await this.props.fetchJobList();
    const currentJob = jobList.payload.find(({ id }) => id === +this.props.match.params.id);
    this.props.fetchJobData(currentJob);
    this.setState({ isFetching: false });
  }

  render() {
    console.log(this.props.job_data)
    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
    }

    return (
      <div>
        <h1>Job View</h1>
      </div>
    );
  }
}

function mapStateToProps({ job_list, job_data }) {
  return {
    job_list,
    job_data
  }
}

export default connect(mapStateToProps, { fetchJobList, fetchJobData })(JobView);