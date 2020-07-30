import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Result } from 'antd';

class NoAuthEmail extends Component {
  constructor(props) {
    super(props);
    this.handleLogout = this.handleLogout.bind(this);
  }

  componentDidMount() {
    if (this.props.current_user.data.is_email_auth) this.props.history.push('/');
  }

  async handleLogout() {
    await axios.get('/api/logout');
    localStorage.setItem('token', '');
    window.location.href = '/';
  }

  render() {
    return (
      <Result
        status='info'
        title='Email Not Authenticated'
        subTitle='Please authenticate your email first to get started'
        extra={
          <Button
            type='danger'
            onClick={this.handleLogout}
          >
            Logout
          </Button>
        }
      />
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps)(NoAuthEmail);