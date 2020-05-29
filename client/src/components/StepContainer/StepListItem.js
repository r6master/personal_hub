import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { MdDragHandle } from 'react-icons/md';
import { Button } from 'antd';
import { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar } from '../../actions';
import TaskListItem from './TaskListItem';
import styles from './StepContainer.module.css';

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);

class StepListItem extends Component {
  renderToolbar() {
    return (
      <div className={styles.Toolbar}>
        <Button
          className={styles.ToolBtn}
          icon='plus'
          shape='circle'
          size='small'
          type='primary'
          onClick={() => {
            this.props.addStep(this.props.stepIndex);
            this.props.selectStep(this.props.stepSequence + 1, this.props.stepIndex + 1);
            this.props.selectTask(this.props.stepSequence + 1, '', '');
            this.props.selectToolbar(`list-step-${this.props.stepSequence + 1}`);
          }}
        />
        <Button
          className={styles.ToolBtn}
          icon='minus'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.props.deleteStep(this.props.stepIndex);
            this.props.selectStep('', '');
            this.props.selectTask('', '', '');
            this.props.selectToolbar('');
          }}
        />
        <Button
          className={styles.ToolBtn}
          disabled={this.props.tasks.length > 0}
          icon='cluster'
          shape='circle'
          size='small'
          onClick={() => this.props.addTask(this.props.stepSequence, 0)}
        />
      </div>
    );
  }

  render() {
    return (
      <div className={styles.StepListItemContainer}>
        <>
          {this.props.job.data.steps.length > 1 && (this.props.mode === 'CREATE' || this.props.isModifying) && (
            <div className={styles.DragIconContainer}>
              <DragHandle />
            </div>
          )}
          <div
            className={`${styles.StepTitleContainer} ${this.props.selected_step.sequence === this.props.stepSequence ? styles.ActiveStepContainer : ''}`}
            onClick={() => {
              this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
              this.props.selectTask(this.props.stepSequence, '', '');
              this.props.selectToolbar(`list-step-${this.props.stepSequence}`);
            }}
          >
            <h3 className={this.props.selected_step.sequence === this.props.stepSequence ? styles.ActiveStepTitle : ''}>{this.props.stepSequence}. {this.props.title}</h3>
          </div>
          {this.props.tasks.map(({ sequence, title }, index) => (
            <TaskListItem
              isModifying={this.props.isModifying}
              key={sequence}
              mode={this.props.mode}
              stepIndex={this.props.stepIndex}
              stepSequence={this.props.stepSequence}
              taskIndex={index}
              taskSequence={sequence}
              title={title}
            />
          ))}
        </>
        {(this.props.selected_toolbar === `list-step-${this.props.stepSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying)) && this.renderToolbar()}
      </div>
    );
  }
}

function mapStateToProps({ job, selected_step, selected_toolbar }) {
  return {
    job,
    selected_step,
    selected_toolbar
  };
};

export default compose(
  connect(mapStateToProps, { addStep, addTask, deleteStep, selectStep, selectTask, selectToolbar }),
  SortableElement
)(StepListItem);