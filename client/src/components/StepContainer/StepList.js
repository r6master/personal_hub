import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Card } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);

class StepList extends Component {
  render() {
    return (
      <Card onClick={() => {
        this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
        this.props.selectToolbar('list-step');
      }}>
        {this.props.job.data.steps.length > 1 && (this.props.type === 'CREATE' || this.props.isModifying) && <DragHandle />}
        <h3>{this.props.stepSequence}. {this.props.title}</h3>
        {this.props.tasks.map(({ sequence, title }, index) => (
          <Card
            size='small'
            key={sequence}
            onClick={e => {
              e.stopPropagation()
              this.props.selectTask(sequence, index);
              this.props.selectToolbar('list-task');
            }}
          >
            <p>{sequence}. {title}</p>
          </Card>
        ))}
      </Card>
    );
  }
}

function mapStateToProps({ job }) {
  return {
    job
  };
};

export default compose(
  connect(mapStateToProps, { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar }),
  SortableElement
)(StepList);