import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';

export default ChildComponent => {
  class ComposedComponent extends Component {
    componentDidMount() {
      this.redirectUser();
    }

    componentDidUpdate() {
      this.redirectUser();
    }

    redirectUser() {
      const { data, is_fetching } = this.props.modules;

      if (this.props.current_user.data.is_admin) {
        return <ChildComponent {...this.props} />;
      }

      if (is_fetching === null) {
        return null;
      }

      if (!is_fetching && data.find(({ name }) => name === this.props.selected_module) === undefined) {
        return this.props.history.push('/');
      }
    }

    render() {
      return <ChildComponent {...this.props} />;
    }
  }

  const mapStateToProps = ({ current_user, modules, selected_module }) => {
    return {
      current_user,
      modules,
      selected_module
    };
  }

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}