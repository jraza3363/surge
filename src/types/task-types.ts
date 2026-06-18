export interface Task {
    type: string
    label: string
    checked: boolean
  }
  
  export interface TaskData {
    subTaskId: string
    title: string
    tasks: Task[]
  }
  
  