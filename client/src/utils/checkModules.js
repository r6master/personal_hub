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
      const { data, is_fetching } = this.props.company_modules;

      if (is_fetching === null) {
        return null;
      }

      if (is_fetching === false && data.find(({ name }) => name.toLowerCase() === this.props.selected_module) === undefined) {
        return this.props.history.push('/company/list');
      }
    }

    render() {
      return <ChildComponent {...this.props} />;
    }
  }

  const mapStateToProps = ({ company_modules, selected_module }) => {
    return {
      company_modules,
      selected_module
    };
  }

  return withRouter(connect(mapStateToProps)(ComposedComponent));
}