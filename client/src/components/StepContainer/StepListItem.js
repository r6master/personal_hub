import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
} from '@material-ui/core';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import { Button, Typography } from 'antd';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { MdDragHandle } from 'react-icons/md';
import {
  addStep,
  addTask,
  deleteStep,
  selectStep,
  selectTask,
  selectToolbar,
} from '../../actions';
import TaskListItem from './TaskListItem';
import styles from './StepContainer.module.css';

const { Text } = Typography;

const DragHandle = SortableHandle(() => (
  <MdDragHandle className={styles.DragIcon} />
));

class StepListItem extends Component {
  constructor(props) {
    super(props);
    this.state = { accordionExpanded: false };
    this.handleListClick = this.handleListClick.bind(this);
    this.handleExpandIconClick = this.handleExpandIconClick.bind(this);
  }

  handleListClick() {
    this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
    this.props.selectTask(this.props.stepSequence, '', '');
    this.props.selectToolbar(`list-step-${this.props.stepSequence}`);
  }

  handleExpandIconClick() {
    this.setState(prevState => ({
      accordionExpanded: !prevState.accordionExpanded,
    }));
  }

  onScrollToNewTask() {
    const activeTask = document.getElementById('active-task-detail');
    activeTask.scrollIntoView({ behavior: 'smooth' });
  }

  renderToolbar() {
    const tools = [
      {
        description: 'Add Step',
        disabled: false,
        url: '/icon/plus.png',
        onClick: () => {
          this.props.addStep(this.props.stepIndex);
          this.props.selectStep(
            this.props.stepSequence + 1,
            this.props.stepIndex + 1
          );
          this.props.selectTask(this.props.stepSequence + 1, '', '');
          this.props.selectToolbar(`list-step-${this.props.stepSequence + 1}`);
        },
      },
      {
        description: 'Remove Step',
        disabled: this.props.length === 1 ? true : false,
        url: '/icon/minus.png',
        onClick: () => {
          this.props.deleteStep(this.props.stepIndex);
          this.props.selectStep('', '');
          this.props.selectTask('', '', '');
          this.props.selectToolbar('');
        },
      },
      {
        description: 'Add Task',
        disabled: false,
        url: '/icon/cluster.png',
        onClick: async () => {
          await this.props.addTask(
            this.props.stepSequence,
            this.props.tasks.length
          );
          await this.props.selectTask(
            this.props.stepSequence,
            this.props.tasks.length,
            this.props.tasks.length
          );
          this.onScrollToNewTask();
        },
      },
    ];
    return (
      <div className={styles.ToolbarContainer}>
        {tools.map(({ description, disabled, url, onClick }, index) =>
          disabled ? (
            <Button
              key={index}
              className={styles.ToolbarBtn}
              disabled={true}
              shape='circle'
              size='small'
            >
              <img alt='icon' className={styles.ToolbarIcon} src={url} />
            </Button>
          ) : (
            <Tooltip key={index} title={description}>
              <Button
                className={styles.ToolbarBtn}
                disabled={false}
                shape='circle'
                size='small'
                onClick={onClick}
              >
                <img alt='icon' className={styles.ToolbarIcon} src={url} />
              </Button>
            </Tooltip>
          )
        )}
      </div>
    );
  }

  render() {
    return (
      <Accordion expanded={this.state.accordionExpanded}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          IconButtonProps={{ onClick: this.handleExpandIconClick }}
        >
          <div
            className={styles.StepHeaderContainer}
            onClick={this.handleListClick}
          >
            <div className={styles.StepTitleContainer}>
              {this.props.length > 1 &&
                (this.props.guide_mode === 'CREATE' ||
                  this.props.is_modifying) && (
                  <div className={styles.DragIconContainer}>
                    <DragHandle />
                  </div>
                )}
              <Text
                strong
                className={
                  this.props.selected_step.sequence === this.props.stepSequence
                    ? styles.ActiveStepTitle
                    : ''
                }
              >
                {this.props.stepSequence}. {this.props.title}
              </Text>
            </div>
            {this.props.selected_toolbar ===
              `list-step-${this.props.stepSequence}` &&
              (this.props.guide_mode === 'CREATE' || this.props.is_modifying) &&
              this.renderToolbar()}
          </div>
        </AccordionSummary>
        <AccordionDetails className={styles.TaskListItemContainer}>
          {this.props.tasks.map(({ is_mandatory, sequence, title }, index) => (
            <TaskListItem
              isMandatory={is_mandatory}
              key={sequence}
              stepIndex={this.props.stepIndex}
              stepSequence={this.props.stepSequence}
              taskIndex={index}
              taskSequence={sequence}
              title={title}
            />
          ))}
        </AccordionDetails>
      </Accordion>
    );
  }
}

function mapStateToProps({
  guide_mode,
  is_modifying,
  selected_step,
  selected_toolbar,
}) {
  return {
    guide_mode,
    is_modifying,
    selected_step,
    selected_toolbar,
  };
}

export default compose(
  connect(mapStateToProps, {
    addStep,
    addTask,
    deleteStep,
    selectStep,
    selectTask,
    selectToolbar,
  }),
  SortableElement
)(StepListItem);
