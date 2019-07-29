import React, { Component } from 'react';
import { connect } from 'react-redux';
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom';
import SignupPage from './SignupPage/SignupPage';
import Home from './Home/Home';
import LoginPage from './LoginPage/LoginPage';
import { fetchCurrentUserData } from '../actions';
import requireAuth from '../utils/requireAuth';

class App extends Component {
  componentDidMount() {
    this.props.fetchCurrentUserData();
  };

  render() {
    return (
      <BrowserRouter>
        <Switch>
          <Route
            exact
            path='/'
            render={() => {
              const { data } = this.props.current_user;
              if (data) {
                return <Redirect to='/home' />;
              } else {
                return <LoginPage />;
              }
            }}
          />
          <Route
            exact
            path='/signup'
            render={() => {
              const { data } = this.props.current_user;
              if (data) {
                return <Redirect to='/home' />;
              } else {
                return <SignupPage />;
              }
            }}
          />
          <Route exact path='/home' component={requireAuth(Home)} />
        </Switch>
      </BrowserRouter>
    );
  }
}

const mapStateToProps = ({ current_user }) => {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(App);