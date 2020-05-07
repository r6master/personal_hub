import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button } from 'antd';
import styles from './StepContainer.module.css';
import { collapseAllPanels, expandAllPanels } from '../../actions';

class ExpandCollapse extends Component {
  render() {
    return (
      <div className={styles.PanelButtonContainer}>
        <Button
          className={styles.ExpandAllBtn}
          icon='plus'
          size='small'
          onClick={() => this.props.expandAllPanels({
            steps: this.props.job.data.steps.map(({ sequence }) => sequence),
            tasks: Array.from(new Set(this.props.job.data.steps.map(({ tasks }) => tasks.map(({ sequence }) => sequence)).reduce((acc, curr) => acc.concat(curr), [])))
          })}
        >
          Expand All
          </Button>
        <Button
          icon='minus'
          size='small'
          onClick={this.props.collapseAllPanels}
        >
          Collapse All
          </Button>
      </div>
    );
  }
}

function mapStateToProps({ job }) {
  return {
    job
  };
};

export default connect(mapStateToProps, { collapseAllPanels, expandAllPanels })(ExpandCollapse)