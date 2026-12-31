window.__ModuleLoader__.load({
  id: '@local/dsh-general-project',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback, useMemo, Fragment } = React;
    // DSH's own overlay, modal, and action primitives for the write confirmation.
    const { Modal: DshModal, Button: DshButton } = require('@deepseek-ai/dsh-client-ui-primitives/client');

    const NS = 'generalProject';
    const KIND = 'general-project';
    const TAB_ID = '@local/dsh-general-project/tab';
    const API_PREFIX = '/dsh-gp/api/';
    const ROOT_KEY = '__root__';
    const STATUSES = ['todo', 'doing', 'done'];
    const PRIORITIES = ['low', 'normal', 'high'];
    const PROJECT_STATUSES = ['planned', 'active', 'complete'];

    const zh = {
      'app.title': '项目管理',
      'app.subtitle': '把项目、任务和资料放在对话旁边',
      'launch.label': '项目管理',
      'guide.title': '项目管理',
      'guide.description': '查看和推进项目、任务与资料',
      'common.refresh': '刷新',
      'common.close': '关闭',
      'common.cancel': '取消',
      'common.retry': '重试',
      'common.loading': '正在加载…',
      'common.me': '我',
      'common.user': '成员',
      'common.unknown': '未知',
      'common.all': '全部',
      'common.back': '返回',
      'common.copy': '复制',
      'common.copied': '已复制',
      'common.copyFailed': '复制失败，请手动选择文字复制。',
      'common.optional': '可选',
      'auth.checkingTitle': '正在核对账号',
      'auth.checkingDesc': '正在通过项目脚本核对本机登录状态…',
      'auth.errorTitle': '暂时无法连接项目脚本',
      'auth.title': '连接通用项目管理',
      'auth.desc': '登录一次，即可在 DSH 里查看和推进真实项目。账号凭据只由项目脚本在本机处理。',
      'auth.step1': '打开 Windows 终端（PowerShell）。',
      'auth.step2': '运行下面的登录命令，按提示选择租户和用户分类，再输入平台账号和密码。密码不会回显。',
      'auth.step3': '登录成功后回到这里，点击“重新检查”。首次运行可能需要下载 Python 依赖。',
      'auth.command': '登录命令',
      'auth.copy': '复制命令',
      'auth.copySuccess': '已复制，请粘贴到终端运行。',
      'auth.check': '我已完成登录，重新检查',
      'auth.checking': '正在检查登录状态…',
      'auth.note': '登录令牌由项目脚本保存在本机，不会显示在此界面。若平台要求滑块验证，请按平台实际流程完成验证并取得标识，再填入上方的可选输入框；插件不会自动完成滑块，也不验证标识，最终以终端登录结果为准。',
      'auth.captchaLabel': '滑块验证标识（仅平台要求时填写）',
      'auth.captchaPlaceholder': '填写平台验证后取得的 captcha-id 值',
      'auth.reason': '项目脚本提示：',
      'auth.terminalHint': '运行后保持终端打开，按其中的中文提示完成登录。',
      'nav.projects': '项目',
      'nav.mine': '我的待办',
      'projects.search': '搜索项目名称、编号或简介',
      'projects.statusAll': '全部状态',
      'projects.new': '新建项目',
      'projects.total': '个项目',
      'projects.myUnfinished': '我的未完成',
      'projects.emptyTitle': '还没有可见的项目',
      'projects.emptyDesc': '你还没有加入任何项目，可以先新建一个，或请管理员、项目负责人把你加入项目。',
      'projects.noMatch': '没有符合筛选条件的项目。',
      'projects.clearFilter': '清除筛选',
      'projects.loading': '正在读取项目…',
      'projects.truncated': '当前仅加载前 {shown} 个项目，共 {total} 个。',
      'projects.progress': '任务进度',
      'projects.roleOwner': '负责人',
      'projects.roleMember': '参与者',
      'projects.myUnfinishedBadge': '我未完成 {count}',
      'projects.tasksCount': '{count} 项任务',
      'projects.reload': '刷新项目',
      'status.planned': '规划中',
      'status.active': '进行中',
      'status.complete': '已完成',
      'status.todo': '待办',
      'status.doing': '进行中',
      'status.done': '已完成',
      'role.owner': '负责人',
      'role.editor': '参与者',
      'role.viewer': '参与者',
      'priority.low': '低优先级',
      'priority.normal': '普通',
      'priority.high': '高优先级',
      'project.back': '全部项目',
      'project.tasks': '任务',
      'project.comments': '留言',
      'project.files': '资料',
      'project.info': '项目信息与成员',
      'project.description': '项目说明',
      'project.noDescription': '暂无项目说明',
      'project.owner': '负责人',
      'project.members': '成员',
      'project.start': '开始日期',
      'project.due': '截止日期',
      'project.progress': '任务进度',
      'project.myUnfinished': '我的未完成',
      'project.loading': '正在读取项目…',
      'project.tasksCount': '{count} 项任务',
      'project.membersCount': '{count} 名成员',
      'task.new': '新建任务',
      'task.create': '新建任务',
      'task.edit': '编辑任务',
      'task.detail': '任务详情',
      'task.list': '列表',
      'task.board': '看板',
      'task.emptyTitle': '暂时没有指派给你的任务',
      'task.emptyDesc': '这个项目里目前没有指派给你的任务；新建任务会默认指派给你。',
      'task.emptyChildren': '暂无下级任务',
      'task.addSubtask': '添加子任务',
      'task.expand': '展开子任务',
      'task.collapse': '折叠子任务',
      'task.noCriterion': '未填写完成标准',
      'task.criterion': '完成标准',
      'task.owner': '负责人',
      'task.unassigned': '未指派',
      'task.parent': '上级任务',
      'task.rootParent': '无（项目第一层）',
      'task.priority': '优先级',
      'task.status': '状态',
      'task.start': '开始日期',
      'task.due': '截止日期',
      'task.nodeNo': '编号',
      'task.created': '创建时间',
      'task.updated': '更新时间',
      'task.directProgress': '直属子任务进度',
      'task.ancestors': '上级路径',
      'task.editAction': '编辑任务',
      'task.overdue': '已逾期',
      'task.createdToast': '任务已创建',
      'task.updatedToast': '任务已更新',
      'task.movedToast': '任务已移到「{status}」',
      'task.hierarchy': '任务层级',
      'task.noTasksForBoard': '暂无可展示的任务',
      'task.notFound': '没有找到这条任务，可能已被移到回收站。',
      'form.createTitle': '新建任务',
      'form.editTitle': '编辑任务',
      'form.name': '任务名称',
      'form.namePlaceholder': '例如：需求评审',
      'form.nameRequired': '请填写任务名称。',
      'form.dateOrder': '截止日期不能早于开始日期。',
      'form.submitting': '请在 DSH 确认窗口中核对…',
      'form.createSubmit': '创建任务',
      'form.editSubmit': '保存修改',
      'form.nativeHint': '提交时会在 DSH 中弹出确认窗口，只显示相关信息；确认后才会写入平台。',
      'form.criterionPlaceholder': '可选：怎样算完成这个任务？',
      'form.selectOwner': '未指派',
      'move.start': '开始',
      'move.complete': '完成',
      'move.back': '退回待办',
      'move.reopen': '重开',
      'write.cancelled': '已取消，本次没有提交任何数据。',
      'write.unexpected': '项目脚本返回了未预期的结果。',
      'write.submitted': '已提交',
      'confirm.title.project/create': '新建项目',
      'confirm.title.project/settings': '编辑项目',
      'confirm.title.task/create': '新建任务',
      'confirm.title.task/update': '编辑任务',
      'confirm.title.task/move': '更新任务状态',
      'confirm.title.task/create-batch': '批量新建任务',
      'confirm.title.comment/create': '发送留言',
      'confirm.title.attachment/upload': '上传附件',
      'confirm.title.trash/delete': '移入回收站',
      'confirm.title.trash/restore': '从回收站恢复',
      'confirm.title.default': '确认提交',
      'confirm.approve.project/create': '确认创建',
      'confirm.approve.project/settings': '确认保存',
      'confirm.approve.task/create': '确认创建',
      'confirm.approve.task/update': '确认保存',
      'confirm.approve.task/move': '确认更新',
      'confirm.approve.task/create-batch': '确认创建',
      'confirm.approve.comment/create': '确认发送',
      'confirm.approve.attachment/upload': '确认上传',
      'confirm.approve.trash/delete': '确认删除',
      'confirm.approve.trash/restore': '确认恢复',
      'confirm.approve.default': '确认提交',
      'confirm.submitting': '正在提交…',
      'task.changeStatus': '更新状态',
      'newProject.title': '新建项目',
      'newProject.name': '项目名称',
      'newProject.namePlaceholder': '给项目起一个清楚的名字',
      'newProject.summary': '一句话简介',
      'newProject.summaryPlaceholder': '这个项目要达成什么？',
      'newProject.description': '详细说明',
      'newProject.descriptionPlaceholder': '背景、范围、协作方式等',
      'newProject.status': '项目状态',
      'newProject.submit': '创建项目',
      'newProject.success': '项目已创建',
      'newProject.hint': '创建后你自动成为负责人。成员和高级设置可在平台网页或通过 Agent 继续维护。',
      'comment.title': '留言',
      'comment.total': '{count} 条留言',
      'comment.empty': '还没有留言，发一条开始讨论吧。',
      'comment.placeholder': '写下留言，支持多行…',
      'comment.send': '发送留言',
      'comment.sending': '请在 DSH 确认窗口中核对…',
      'comment.reply': '回复',
      'comment.replyPrefix': '回复',
      'comment.replyingTo': '正在回复：{who}',
      'comment.cancelReply': '取消回复',
      'comment.sent': '留言已发送',
      'comment.more': '加载更早的留言',
      'comment.moreLoading': '正在加载更早的留言…',
      'comment.loading': '正在读取留言…',
      'comment.emptyText': '请先输入留言内容。',
      'comment.attachments': '留言附件',
      'comment.readAttachment': '读取附件正文',
      'file.projectTitle': '项目资料库',
      'file.taskTitle': '任务附件',
      'file.upload': '上传文件',
      'file.uploading': '请选择文件并在 DSH 中确认…',
      'file.empty': '这里还没有资料或附件。',
      'file.read': '读取正文',
      'file.reading': '读取中…',
      'file.uploaded': '文件已上传并关联到项目',
      'file.loading': '正在读取资料清单…',
      'file.preview': '正文预览',
      'file.readSuccess': '附件正文已读取，可在预览中查看。',
      'file.closePreview': '收起预览',
      'file.warning': '提取提示：',
      'file.uploadHint': '上传会先打开本机文件选择框，再在 DSH 中弹出确认窗口；取消任一步都不会写入。',
      'mine.title': '我的待办',
      'mine.includeDone': '包含已完成',
      'mine.empty': '目前没有符合条件的待办任务。',
      'mine.loading': '正在读取你的待办…',
      'mine.total': '{count} 项待办',
      'mine.truncated': '当前仅加载前 {shown} 项待办，共 {total} 项。',
      'mine.openTask': '在项目中查看',
      'mine.assignedIn': '所属项目',
      'mine.updatedToast': '任务状态已更新',
      'time.unknown': '时间未知',
      'boundary.title': '项目管理界面加载失败',
      'boundary.desc': '请先刷新页面重试。如果仍然空白或失败，请把下面的错误信息发给助手。',
      'boundary.retry': '重新加载界面',
    };

    const en = {
      'app.title': 'Projects',
      'app.subtitle': 'Keep projects, tasks, and files beside the conversation',
      'launch.label': 'Projects',
      'guide.title': 'Projects',
      'guide.description': 'Review and advance projects, tasks, and files',
      'common.refresh': 'Refresh',
      'common.close': 'Close',
      'common.cancel': 'Cancel',
      'common.retry': 'Retry',
      'common.loading': 'Loading…',
      'common.me': 'Me',
      'common.user': 'Member',
      'common.unknown': 'Unknown',
      'common.all': 'All',
      'common.back': 'Back',
      'common.copy': 'Copy',
      'common.copied': 'Copied',
      'common.copyFailed': 'Copy failed. Select the text and copy it manually.',
      'common.optional': 'Optional',
      'auth.checkingTitle': 'Checking your account',
      'auth.checkingDesc': 'Asking the project script to verify the local login…',
      'auth.errorTitle': 'Could not reach the project script',
      'auth.title': 'Connect general project management',
      'auth.desc': 'Sign in once to work with real projects inside DSH. Credentials are handled locally by the existing project script.',
      'auth.step1': 'Open Windows Terminal (PowerShell).',
      'auth.step2': 'Run the login command below. Choose your tenant and user category, then enter your platform account and password. The password is not echoed.',
      'auth.step3': 'After login succeeds, return here and choose “Check again”. The first run may download Python dependencies.',
      'auth.command': 'Login command',
      'auth.copy': 'Copy command',
      'auth.copySuccess': 'Copied. Paste it into the terminal and run it.',
      'auth.check': 'I have signed in — check again',
      'auth.checking': 'Checking login status…',
      'auth.note': 'The project script stores its login token locally; this page never displays it. If the platform requires a slider challenge, follow its normal flow to complete the challenge and obtain an identifier, then enter it in the optional field above. The plugin neither solves nor validates challenges; the terminal login result is authoritative.',
      'auth.captchaLabel': 'Slider challenge identifier (only when the platform requires it)',
      'auth.captchaPlaceholder': 'Paste the captcha-id value obtained from platform verification',
      'auth.reason': 'Project script message: ',
      'auth.terminalHint': 'Keep the terminal open and follow its prompts to finish signing in.',
      'nav.projects': 'Projects',
      'nav.mine': 'My tasks',
      'projects.search': 'Search project name, key, or summary',
      'projects.statusAll': 'All statuses',
      'projects.new': 'New project',
      'projects.total': 'projects',
      'projects.myUnfinished': 'My open tasks',
      'projects.emptyTitle': 'No visible projects yet',
      'projects.emptyDesc': 'You have not joined any project. Create one, or ask an administrator or project owner to add you.',
      'projects.noMatch': 'No projects match these filters.',
      'projects.clearFilter': 'Clear filters',
      'projects.loading': 'Loading projects…',
      'projects.truncated': 'Only the first {shown} of {total} projects are loaded.',
      'projects.progress': 'Task progress',
      'projects.roleOwner': 'Owner',
      'projects.roleMember': 'Participant',
      'projects.myUnfinishedBadge': '{count} open for me',
      'projects.tasksCount': '{count} tasks',
      'projects.reload': 'Refresh projects',
      'status.planned': 'Planned',
      'status.active': 'Active',
      'status.complete': 'Complete',
      'status.todo': 'To do',
      'status.doing': 'In progress',
      'status.done': 'Done',
      'role.owner': 'Owner',
      'role.editor': 'Participant',
      'role.viewer': 'Participant',
      'priority.low': 'Low',
      'priority.normal': 'Normal',
      'priority.high': 'High',
      'project.back': 'All projects',
      'project.tasks': 'Tasks',
      'project.comments': 'Comments',
      'project.files': 'Files',
      'project.info': 'Project details and members',
      'project.description': 'Description',
      'project.noDescription': 'No description yet',
      'project.owner': 'Owner',
      'project.members': 'Members',
      'project.start': 'Start',
      'project.due': 'Due',
      'project.progress': 'Task progress',
      'project.myUnfinished': 'Open for me',
      'project.loading': 'Loading project…',
      'project.tasksCount': '{count} tasks',
      'project.membersCount': '{count} members',
      'task.new': 'New task',
      'task.create': 'New task',
      'task.edit': 'Edit task',
      'task.detail': 'Task details',
      'task.list': 'List',
      'task.board': 'Board',
      'task.emptyTitle': 'No tasks assigned to you yet',
      'task.emptyDesc': 'This project has no tasks owned by your current account. New tasks are assigned to you by default.',
      'task.emptyChildren': 'No subtasks',
      'task.addSubtask': 'Add subtask',
      'task.expand': 'Expand subtasks',
      'task.collapse': 'Collapse subtasks',
      'task.noCriterion': 'No completion criteria provided',
      'task.criterion': 'Completion criteria',
      'task.owner': 'Owner',
      'task.unassigned': 'Unassigned',
      'task.parent': 'Parent task',
      'task.rootParent': 'None (top level)',
      'task.priority': 'Priority',
      'task.status': 'Status',
      'task.start': 'Start',
      'task.due': 'Due',
      'task.nodeNo': 'No.',
      'task.created': 'Created',
      'task.updated': 'Updated',
      'task.directProgress': 'Direct subtask progress',
      'task.ancestors': 'Path',
      'task.editAction': 'Edit task',
      'task.overdue': 'Overdue',
      'task.createdToast': 'Task created',
      'task.updatedToast': 'Task updated',
      'task.movedToast': 'Task moved to “{status}”',
      'task.hierarchy': 'Hierarchy',
      'task.noTasksForBoard': 'No tasks to show',
      'task.notFound': 'This task was not found. It may have been moved to the recycle bin.',
      'form.createTitle': 'New task',
      'form.editTitle': 'Edit task',
      'form.name': 'Task title',
      'form.namePlaceholder': 'For example: Requirements review',
      'form.nameRequired': 'Enter a task title.',
      'form.dateOrder': 'Due date cannot be earlier than start date.',
      'form.submitting': 'Check the DSH confirmation window…',
      'form.createSubmit': 'Create task',
      'form.editSubmit': 'Save changes',
      'form.nativeHint': 'Submitting opens a DSH confirmation window with the relevant details. Nothing is written until you confirm there.',
      'form.criterionPlaceholder': 'Optional: what does done look like?',
      'form.selectOwner': 'Unassigned',
      'move.start': 'Start',
      'move.complete': 'Complete',
      'move.back': 'Back to to-do',
      'move.reopen': 'Reopen',
      'write.cancelled': 'Cancelled. Nothing was submitted.',
      'write.unexpected': 'The project script returned an unexpected result.',
      'write.submitted': 'Submitted',
      'confirm.title.project/create': 'New project',
      'confirm.title.project/settings': 'Edit project',
      'confirm.title.task/create': 'New task',
      'confirm.title.task/update': 'Edit task',
      'confirm.title.task/move': 'Update task status',
      'confirm.title.task/create-batch': 'Create tasks in batch',
      'confirm.title.comment/create': 'Post comment',
      'confirm.title.attachment/upload': 'Upload attachment',
      'confirm.title.trash/delete': 'Move to recycle bin',
      'confirm.title.trash/restore': 'Restore from recycle bin',
      'confirm.title.default': 'Confirm submission',
      'confirm.approve.project/create': 'Create',
      'confirm.approve.project/settings': 'Save changes',
      'confirm.approve.task/create': 'Create',
      'confirm.approve.task/update': 'Save changes',
      'confirm.approve.task/move': 'Update',
      'confirm.approve.task/create-batch': 'Create',
      'confirm.approve.comment/create': 'Post',
      'confirm.approve.attachment/upload': 'Upload',
      'confirm.approve.trash/delete': 'Move to recycle bin',
      'confirm.approve.trash/restore': 'Restore',
      'confirm.approve.default': 'Confirm',
      'confirm.submitting': 'Submitting…',
      'task.changeStatus': 'Update status',
      'newProject.title': 'New project',
      'newProject.name': 'Project name',
      'newProject.namePlaceholder': 'Give the project a clear name',
      'newProject.summary': 'One-line summary',
      'newProject.summaryPlaceholder': 'What should this project achieve?',
      'newProject.description': 'Description',
      'newProject.descriptionPlaceholder': 'Context, scope, how the team will work, and so on',
      'newProject.status': 'Status',
      'newProject.submit': 'Create project',
      'newProject.success': 'Project created',
      'newProject.hint': 'You become the owner automatically. Manage members and advanced settings on the platform website or through the agent.',
      'comment.title': 'Comments',
      'comment.total': '{count} comments',
      'comment.empty': 'No comments yet. Start the discussion.',
      'comment.placeholder': 'Write a comment. Multiple lines are supported…',
      'comment.send': 'Post comment',
      'comment.sending': 'Check the DSH confirmation window…',
      'comment.reply': 'Reply',
      'comment.replyPrefix': 'Replying to',
      'comment.replyingTo': 'Replying to: {who}',
      'comment.cancelReply': 'Cancel reply',
      'comment.sent': 'Comment posted',
      'comment.more': 'Load earlier comments',
      'comment.moreLoading': 'Loading earlier comments…',
      'comment.loading': 'Loading comments…',
      'comment.emptyText': 'Enter a comment first.',
      'comment.attachments': 'Comment attachments',
      'comment.readAttachment': 'Read attachment text',
      'file.projectTitle': 'Project library',
      'file.taskTitle': 'Task attachments',
      'file.upload': 'Upload file',
      'file.uploading': 'Choose a file and confirm in DSH…',
      'file.empty': 'There are no files or attachments here yet.',
      'file.read': 'Read text',
      'file.reading': 'Reading…',
      'file.uploaded': 'File uploaded and linked to the project',
      'file.loading': 'Loading files…',
      'file.preview': 'Text preview',
      'file.readSuccess': 'Attachment text loaded. You can read it in the preview.',
      'file.closePreview': 'Hide preview',
      'file.warning': 'Extraction notice: ',
      'file.uploadHint': 'Upload first opens the local file picker, then shows a DSH confirmation window. Cancelling either step writes nothing.',
      'mine.title': 'My tasks',
      'mine.includeDone': 'Include completed',
      'mine.empty': 'No tasks match these filters.',
      'mine.loading': 'Loading your tasks…',
      'mine.total': '{count} tasks',
      'mine.truncated': 'Only the first {shown} of {total} tasks are loaded.',
      'mine.openTask': 'Open in project',
      'mine.assignedIn': 'Project',
      'mine.updatedToast': 'Task status updated',
      'time.unknown': 'Time unknown',
      'boundary.title': 'The project manager UI failed to load',
      'boundary.desc': 'Refresh the page and try again. If it still fails, send the error below to the assistant.',
      'boundary.retry': 'Reload interface',
    };

    const CSS = `
.dsh-gp-launch { display:inline-flex; align-items:center; justify-content:center; gap:5px; height:28px; padding:0 8px; border:1px solid transparent; border-radius:7px; background:transparent; color:var(--dsw-alias-label-secondary); font:500 12px/1 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif; cursor:pointer; white-space:nowrap; transition:background .12s ease,color .12s ease; }
.dsh-gp-launch:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-gp-launch:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.dsh-gp-app, .dsh-gp-app * { box-sizing:border-box; }
.dsh-gp-app { position:relative; flex:1 1 auto; align-self:stretch; width:100%; height:100%; min-width:0; min-height:0; container-type:inline-size; display:flex; flex-direction:column; overflow:hidden; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font-family:"Microsoft YaHei UI","PingFang SC",system-ui,sans-serif; font-size:13px; line-height:1.55; -webkit-font-smoothing:antialiased; }
.dsh-gp-app button, .dsh-gp-app input, .dsh-gp-app select, .dsh-gp-app textarea { font:inherit; }
.dsh-gp-app button { cursor:pointer; }
.dsh-gp-app button:disabled { cursor:default; opacity:.5; }
.dsh-gp-app :focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.dsh-gp-app h1, .dsh-gp-app h2, .dsh-gp-app h3, .dsh-gp-app p { margin:0; }
.dsh-gp-masthead { flex:none; display:flex; align-items:center; gap:9px; padding:12px 14px 9px; }
.dsh-gp-logo { flex:none; width:30px; height:30px; display:inline-flex; align-items:center; justify-content:center; border-radius:9px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-brand-primary); }
.dsh-gp-brand { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; }
.dsh-gp-brand-title { font-size:14px; line-height:1.35; font-weight:650; letter-spacing:.01em; }
.dsh-gp-brand-sub { color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.dsh-gp-mainnav { flex:none; display:flex; align-items:center; gap:4px; padding:1px 14px 8px; border-bottom:1px solid var(--dsw-alias-border-l1); }
.dsh-gp-navbutton { display:inline-flex; align-items:center; gap:5px; min-height:28px; padding:0 10px; border:0; border-radius:8px; background:transparent; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:600; }
.dsh-gp-navbutton:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-gp-navbutton[aria-current="page"] { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-gp-scroll { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:13px 14px 34px; }
.dsh-gp-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:30px; padding:0 10px; border:1px solid var(--dsw-alias-border-l2); border-radius:8px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font-size:12px; line-height:1.2; font-weight:600; white-space:nowrap; transition:background .12s ease,border-color .12s ease,color .12s ease; }
.dsh-gp-btn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-btn-primary { border-color:var(--dsw-alias-label-primary); background:var(--dsw-alias-label-primary); color:var(--dsw-alias-bg-base); }
.dsh-gp-btn-primary:hover:not(:disabled) { background:color-mix(in srgb,var(--dsw-alias-label-primary) 86%,var(--dsw-alias-bg-base)); }
.dsh-gp-btn-ghost { border-color:transparent; background:transparent; color:var(--dsw-alias-label-secondary); }
.dsh-gp-btn-ghost:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-gp-btn-danger { border-color:var(--dsw-alias-state-error-primary); background:transparent; color:var(--dsw-alias-state-error-primary); }
.dsh-gp-btn-sm { min-height:25px; padding:0 7px; border-radius:6px; font-size:11.5px; gap:3px; }
.dsh-gp-iconbtn { flex:none; width:30px; height:30px; padding:0; display:inline-flex; align-items:center; justify-content:center; border:0; border-radius:8px; background:transparent; color:var(--dsw-alias-label-secondary); }
.dsh-gp-iconbtn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-gp-iconbtn-sm { width:24px; height:24px; border-radius:6px; }
.dsh-gp-linkbtn { display:inline-flex; align-items:center; gap:4px; padding:0; border:0; background:transparent; color:var(--dsw-alias-brand-primary); font-weight:600; font-size:12px; }
.dsh-gp-linkbtn:hover { text-decoration:underline; }
.dsh-gp-input, .dsh-gp-select, .dsh-gp-textarea { width:100%; min-height:32px; padding:6px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font-size:12.5px; line-height:1.45; outline:none; transition:border-color .12s ease,box-shadow .12s ease; }
.dsh-gp-input::placeholder, .dsh-gp-textarea::placeholder { color:var(--dsw-alias-label-secondary); opacity:.75; }
.dsh-gp-input:focus, .dsh-gp-select:focus, .dsh-gp-textarea:focus { outline:none; border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent); }
.dsh-gp-textarea { min-height:76px; resize:vertical; }
.dsh-gp-select { padding-right:24px; }
.dsh-gp-field { display:flex; flex-direction:column; gap:4px; min-width:0; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:500; }
.dsh-gp-field > span { display:flex; align-items:center; gap:4px; }
.dsh-gp-optional { font-weight:400; opacity:.78; }
.dsh-gp-form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.dsh-gp-span2 { grid-column:1 / -1; }
.dsh-gp-toolbar { display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:10px; }
.dsh-gp-toolbar-spread { justify-content:space-between; }
.dsh-gp-toolbar-right { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.dsh-gp-search { position:relative; flex:1; min-width:135px; }
.dsh-gp-search > svg { position:absolute; left:9px; top:50%; transform:translateY(-50%); color:var(--dsw-alias-label-secondary); pointer-events:none; }
.dsh-gp-search .dsh-gp-input { padding-left:29px; }
.dsh-gp-filter { flex:none; width:auto; min-width:100px; }
.dsh-gp-stats { display:flex; align-items:center; flex-wrap:wrap; gap:6px 12px; margin-bottom:10px; color:var(--dsw-alias-label-secondary); font-size:11.5px; }
.dsh-gp-stats strong { color:var(--dsw-alias-label-primary); font-weight:650; }
.dsh-gp-project-list { display:flex; flex-direction:column; gap:8px; }
.dsh-gp-project-card { display:block; width:100%; padding:11px 12px; text-align:left; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; background:var(--dsw-alias-bg-layer-1); color:inherit; transition:border-color .12s ease,background .12s ease; }
.dsh-gp-project-card:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-project-head { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
.dsh-gp-project-name { min-width:0; font-size:13.5px; line-height:1.45; font-weight:650; overflow-wrap:anywhere; }
.dsh-gp-project-key { margin-top:1px; color:var(--dsw-alias-label-secondary); font:11px/1.4 Consolas,"Microsoft YaHei UI",monospace; }
.dsh-gp-project-summary { margin-top:5px !important; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:1.55; overflow-wrap:anywhere; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.dsh-gp-project-foot { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; margin-top:8px; color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-chip { display:inline-flex; align-items:center; gap:4px; padding:1px 7px; border:1px solid transparent; border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11px; line-height:17px; font-weight:600; white-space:nowrap; }
.dsh-gp-chip-active { border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,transparent); color:var(--dsw-alias-brand-primary); }
.dsh-gp-chip-complete { border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 24%,transparent); background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent); color:var(--dsw-alias-state-success-primary); }
.dsh-gp-chip-planned { color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-chip-doing { border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent); color:var(--dsw-alias-brand-primary); }
.dsh-gp-chip-done { border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 22%,transparent); background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent); color:var(--dsw-alias-state-success-primary); }
.dsh-gp-chip-todo { color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-chip-high { border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,transparent); background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent); color:var(--dsw-alias-state-error-primary); }
.dsh-gp-chip-warn { border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 24%,transparent); background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent); color:var(--dsw-alias-state-warn-primary); }
/* Status chip with hover/focus status menu. The wrapper stays small so the popup can overlay following rows. */
.dsh-gp-status-switch { position:relative; display:inline-flex; flex:none; }
.dsh-gp-status-trigger { cursor:pointer; font-family:inherit; appearance:none; }
.dsh-gp-status-trigger:hover:not(:disabled), .dsh-gp-status-trigger[aria-expanded="true"] { border-color:var(--dsw-alias-border-l2); }
.dsh-gp-status-trigger:disabled { cursor:default; }
.dsh-gp-status-caret { display:inline-flex; align-items:center; margin-left:-1px; opacity:.55; transition:opacity .12s ease; }
.dsh-gp-status-switch:hover .dsh-gp-status-caret, .dsh-gp-status-trigger[aria-expanded="true"] .dsh-gp-status-caret { opacity:1; }
.dsh-gp-status-pop { position:absolute; top:100%; right:0; z-index:36; min-width:108px; display:flex; flex-direction:column; gap:1px; padding:4px; border:1px solid var(--dsw-alias-border-l2); border-radius:9px; background:var(--dsw-alias-bg-layer-1); box-shadow:0 10px 24px rgba(0,0,0,.24); }
.dsh-gp-status-pop-left { right:auto; left:0; }
.dsh-gp-status-option { display:flex; align-items:center; gap:5px; width:100%; padding:4px 7px; border:0; border-radius:6px; background:transparent; color:var(--dsw-alias-label-primary); font-size:11.5px; line-height:1.5; font-weight:550; text-align:left; white-space:nowrap; }
.dsh-gp-status-option:hover:not(:disabled), .dsh-gp-status-option:focus-visible { background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-app .dsh-gp-status-option:disabled { opacity:1; cursor:default; }
.dsh-gp-status-option[aria-checked="true"] { color:var(--dsw-alias-label-secondary); }
.dsh-gp-status-check { flex:none; width:11px; height:11px; display:inline-flex; align-items:center; justify-content:center; color:var(--dsw-alias-brand-primary); }
.dsh-gp-status-dot { flex:none; width:6px; height:6px; border-radius:50%; background:var(--dsw-alias-label-secondary); }
.dsh-gp-status-dot-doing { background:var(--dsw-alias-brand-primary); }
.dsh-gp-status-dot-done { background:var(--dsw-alias-state-success-primary); }
.dsh-gp-progress { display:flex; align-items:center; gap:7px; min-width:0; flex:1; }
.dsh-gp-progress-track { flex:1; height:5px; min-width:35px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); overflow:hidden; }
.dsh-gp-progress-fill { height:100%; border-radius:inherit; background:var(--dsw-alias-brand-primary); transition:width .2s ease; }
.dsh-gp-progress-fill[data-complete="true"] { background:var(--dsw-alias-state-success-primary); }
.dsh-gp-progress-text { flex:none; color:var(--dsw-alias-label-secondary); font-size:11px; font-variant-numeric:tabular-nums; }
.dsh-gp-state { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:7px; padding:26px 14px; text-align:center; color:var(--dsw-alias-label-secondary); font-size:12px; }
.dsh-gp-state-icon { width:38px; height:38px; display:inline-flex; align-items:center; justify-content:center; border-radius:12px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); margin-bottom:2px; }
.dsh-gp-state-title { color:var(--dsw-alias-label-primary); font-size:13.5px; font-weight:650; }
.dsh-gp-state-desc { max-width:310px; line-height:1.65; }
.dsh-gp-banner { display:flex; align-items:flex-start; gap:7px; padding:8px 10px; margin-bottom:10px; border:1px solid var(--dsw-alias-border-l2); border-radius:9px; color:var(--dsw-alias-label-secondary); background:var(--dsw-alias-bg-layer-1); font-size:12px; line-height:1.55; overflow-wrap:anywhere; }
.dsh-gp-banner-error { border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1)); color:var(--dsw-alias-state-error-primary); background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 6%,var(--dsw-alias-bg-layer-1)); }
.dsh-gp-banner-warn { border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,var(--dsw-alias-border-l1)); color:var(--dsw-alias-state-warn-primary); background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,var(--dsw-alias-bg-layer-1)); }
.dsh-gp-banner-text { flex:1; min-width:0; white-space:pre-wrap; }
.dsh-gp-spinner { width:14px; height:14px; flex:none; display:inline-block; border-radius:50%; border:2px solid var(--dsw-alias-border-l2); border-top-color:var(--dsw-alias-brand-primary); animation:dsh-gp-spin .8s linear infinite; }
.dsh-gp-spinner-sm { width:11px; height:11px; border-width:1.5px; }
.dsh-gp-spin { animation:dsh-gp-spin .8s linear infinite; }
@keyframes dsh-gp-spin { to { transform:rotate(360deg); } }
@media (prefers-reduced-motion:reduce) { .dsh-gp-spinner, .dsh-gp-spin { animation-duration:1.8s; } }
.dsh-gp-auth { flex:1; min-height:0; overflow-y:auto; display:flex; justify-content:center; padding:20px 16px 34px; }
.dsh-gp-auth-card { width:100%; max-width:580px; align-self:flex-start; padding:20px 18px; border:1px solid var(--dsw-alias-border-l1); border-radius:14px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-auth-icon { width:42px; height:42px; display:inline-flex; align-items:center; justify-content:center; border-radius:12px; background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-layer-2)); color:var(--dsw-alias-brand-primary); margin-bottom:11px; }
.dsh-gp-auth-title { font-size:17px; line-height:1.4; font-weight:650; }
.dsh-gp-auth-desc { margin-top:6px !important; color:var(--dsw-alias-label-secondary); font-size:12.5px; line-height:1.7; }
.dsh-gp-steps { list-style:none; margin:15px 0 0; padding:0; display:flex; flex-direction:column; gap:9px; counter-reset:dsh-gp-step; }
.dsh-gp-steps li { display:flex; align-items:flex-start; gap:8px; color:var(--dsw-alias-label-primary); font-size:12.5px; line-height:1.7; counter-increment:dsh-gp-step; }
.dsh-gp-steps li::before { content:counter(dsh-gp-step); flex:none; width:19px; height:19px; margin-top:1px; display:inline-flex; align-items:center; justify-content:center; border-radius:50%; border:1px solid var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:10.5px; font-weight:650; }
.dsh-gp-command { margin-top:8px; padding:9px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); font:11.5px/1.65 Consolas,"Microsoft YaHei UI",monospace; white-space:pre-wrap; word-break:break-all; user-select:all; }
.dsh-gp-command-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:13px; color:var(--dsw-alias-label-secondary); font-size:11.5px; font-weight:600; }
.dsh-gp-auth-actions { display:flex; flex-wrap:wrap; gap:7px; margin-top:14px; }
.dsh-gp-auth-note { margin-top:12px !important; display:flex; gap:6px; align-items:flex-start; color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.7; }
.dsh-gp-auth-note svg { flex:none; margin-top:2px; }
.dsh-gp-auth-reason { margin-top:10px; padding:8px 10px; border-radius:8px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.65; overflow-wrap:anywhere; white-space:pre-wrap; }
.dsh-gp-workspace-head { margin-bottom:10px; }
.dsh-gp-back { margin:0 0 7px -5px; }
.dsh-gp-project-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
.dsh-gp-project-heading h2 { min-width:0; font-size:17px; line-height:1.42; font-weight:650; overflow-wrap:anywhere; }
.dsh-gp-project-meta { margin-top:3px; color:var(--dsw-alias-label-secondary); font:11px/1.5 Consolas,"Microsoft YaHei UI",monospace; }
.dsh-gp-project-summary-text { margin-top:6px !important; color:var(--dsw-alias-label-secondary); font-size:12.5px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; }
.dsh-gp-overview-stats { display:flex; flex-wrap:wrap; align-items:center; gap:6px 11px; margin-top:9px; color:var(--dsw-alias-label-secondary); font-size:11.5px; }
.dsh-gp-overview-stats .dsh-gp-progress { flex:none; width:140px; }
.dsh-gp-details { margin-top:10px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); overflow:hidden; }
.dsh-gp-details > summary { padding:7px 10px; cursor:pointer; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:550; user-select:none; }
.dsh-gp-details > summary:hover { color:var(--dsw-alias-label-primary); }
.dsh-gp-details-body { padding:9px 10px 10px; border-top:1px solid var(--dsw-alias-border-l1); display:flex; flex-direction:column; gap:8px; font-size:12px; }
.dsh-gp-kv { display:grid; grid-template-columns:74px minmax(0,1fr); gap:5px 8px; }
.dsh-gp-kv dt { color:var(--dsw-alias-label-secondary); }
.dsh-gp-kv dd { margin:0; min-width:0; overflow-wrap:anywhere; line-height:1.65; }
.dsh-gp-member-list { display:flex; flex-wrap:wrap; gap:4px; }
.dsh-gp-member { display:inline-flex; align-items:center; gap:4px; max-width:100%; padding:1px 6px; border-radius:6px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-member b { color:var(--dsw-alias-label-primary); font-weight:550; overflow-wrap:anywhere; }
.dsh-gp-subnav { display:flex; align-items:center; gap:2px; margin:11px 0 10px; border-bottom:1px solid var(--dsw-alias-border-l1); }
.dsh-gp-subnav button { display:inline-flex; align-items:center; gap:5px; padding:6px 10px 7px; margin-bottom:-1px; border:0; border-bottom:2px solid transparent; border-radius:7px 7px 0 0; background:transparent; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:600; }
.dsh-gp-subnav button:hover { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-subnav button[aria-selected="true"] { color:var(--dsw-alias-label-primary); border-bottom-color:var(--dsw-alias-brand-primary); }
.dsh-gp-segment { display:inline-flex; align-items:center; gap:2px; padding:2px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-segment > button { flex:1; min-height:24px; display:inline-flex; align-items:center; justify-content:center; gap:4px; padding:0 8px; border:0; border-radius:6px; background:transparent; color:var(--dsw-alias-label-secondary); font-size:11.5px; font-weight:600; white-space:nowrap; }
.dsh-gp-segment > button:hover:not(:disabled) { color:var(--dsw-alias-label-primary); }
.dsh-gp-segment > button[aria-pressed="true"], .dsh-gp-segment > button[aria-selected="true"] { background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); }
.dsh-gp-tree { display:flex; flex-direction:column; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); overflow:visible; }
.dsh-gp-tree > .dsh-gp-task-row:first-child { border-radius:9px 9px 0 0; }
.dsh-gp-tree > .dsh-gp-task-row:last-child { border-radius:0 0 9px 9px; }
.dsh-gp-tree > .dsh-gp-task-row:only-child { border-radius:9px; }
.dsh-gp-task-row { display:flex; align-items:center; gap:3px; min-height:38px; padding:3px 4px 3px 3px; transition:background .1s ease; }
.dsh-gp-task-row + .dsh-gp-task-row { border-top:1px solid var(--dsw-alias-border-l1); }
.dsh-gp-task-row:hover { background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-tree-toggle { flex:none; width:21px; height:24px; padding:0; display:inline-flex; align-items:center; justify-content:center; border:0; border-radius:5px; background:transparent; color:var(--dsw-alias-label-secondary); }
.dsh-gp-tree-toggle:hover:not(:disabled) { color:var(--dsw-alias-label-primary); }
.dsh-gp-tree-leaf { flex:none; width:21px; height:24px; display:inline-flex; align-items:center; justify-content:center; color:var(--dsw-alias-border-l2); }
.dsh-gp-task-main { flex:1; min-width:0; display:flex; align-items:center; gap:6px; padding:3px 2px; border:0; background:transparent; color:inherit; text-align:left; }
.dsh-gp-task-node { flex:none; color:var(--dsw-alias-label-secondary); font:10.5px/1 Consolas,monospace; opacity:.9; }
.dsh-gp-task-title { min-width:0; font-size:12.5px; line-height:1.5; overflow-wrap:anywhere; }
.dsh-gp-task-main:hover .dsh-gp-task-title { color:var(--dsw-alias-brand-primary); }
.dsh-gp-task-stage .dsh-gp-task-title { font-weight:600; }
.dsh-gp-task-meta { flex:none; display:flex; align-items:center; gap:4px; }
.dsh-gp-due { color:var(--dsw-alias-label-secondary); font-size:10.5px; white-space:nowrap; font-variant-numeric:tabular-nums; }
.dsh-gp-due-overdue { color:var(--dsw-alias-state-error-primary); font-weight:600; }
.dsh-gp-row-add { flex:none; width:24px; height:24px; padding:0; display:inline-flex; align-items:center; justify-content:center; border:0; border-radius:6px; background:transparent; color:var(--dsw-alias-label-secondary); }
.dsh-gp-row-add:hover:not(:disabled) { background:var(--dsw-alias-bg-base); color:var(--dsw-alias-brand-primary); }
.dsh-gp-board { display:flex; align-items:flex-start; gap:8px; overflow-x:auto; padding:0 0 5px; overscroll-behavior-x:contain; }
.dsh-gp-column { flex:1 0 160px; min-width:0; display:flex; flex-direction:column; gap:6px; min-height:110px; padding:7px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-column-head { display:flex; align-items:center; gap:6px; padding:1px 2px 4px; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:650; }
.dsh-gp-count { margin-left:auto; padding:0 5px; border-radius:999px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); font-size:10.5px; line-height:17px; font-variant-numeric:tabular-nums; }
.dsh-gp-kanban-card { display:flex; flex-direction:column; gap:6px; padding:8px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-kanban-title { width:100%; padding:0; border:0; background:transparent; color:var(--dsw-alias-label-primary); text-align:left; font-size:12.5px; line-height:1.55; font-weight:550; overflow-wrap:anywhere; }
.dsh-gp-kanban-title:hover { color:var(--dsw-alias-brand-primary); }
.dsh-gp-kanban-meta { display:flex; flex-wrap:wrap; align-items:center; gap:4px; color:var(--dsw-alias-label-secondary); font-size:10.5px; }
.dsh-gp-kanban-actions { display:flex; flex-wrap:wrap; gap:4px; }
.dsh-gp-column-empty { padding:8px 3px; color:var(--dsw-alias-label-secondary); font-size:11px; opacity:.8; }
.dsh-gp-layer { position:absolute; inset:0; z-index:40; display:flex; flex-direction:column; background:var(--dsw-alias-bg-base); }
.dsh-gp-sheet-head { flex:none; display:flex; align-items:center; gap:5px; min-height:45px; padding:7px 10px 7px 12px; border-bottom:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-base); }
.dsh-gp-sheet-title { flex:1; min-width:0; font-size:13px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.dsh-gp-sheet-body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:13px 14px 34px; }
.dsh-gp-task-heading { display:flex; align-items:flex-start; gap:7px; }
.dsh-gp-task-heading h3 { min-width:0; font-size:16px; line-height:1.5; font-weight:650; overflow-wrap:anywhere; }
.dsh-gp-hash { flex:none; margin-top:4px; color:var(--dsw-alias-label-secondary); font:11px/1.5 Consolas,monospace; }
.dsh-gp-path { display:flex; flex-wrap:wrap; align-items:center; gap:3px; margin-top:5px; color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:1.6; }
.dsh-gp-path span { overflow-wrap:anywhere; }
.dsh-gp-path svg { flex:none; opacity:.65; }
.dsh-gp-detail-move { margin-top:10px; }
.dsh-gp-detail-move .dsh-gp-segment { display:flex; width:100%; }
.dsh-gp-detail-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; margin-top:10px; }
.dsh-gp-cell { min-width:0; padding:7px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-cell-wide { grid-column:1 / -1; }
.dsh-gp-cell-label { color:var(--dsw-alias-label-secondary); font-size:10.5px; line-height:1.5; }
.dsh-gp-cell-value { margin-top:2px; font-size:12px; line-height:1.6; font-weight:500; overflow-wrap:anywhere; white-space:pre-wrap; }
.dsh-gp-section { margin-top:15px; }
.dsh-gp-section-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; }
.dsh-gp-section-title { display:flex; align-items:center; gap:5px; font-size:12.5px; font-weight:650; color:var(--dsw-alias-label-primary); }
.dsh-gp-section-hint { color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-modal-backdrop { position:absolute; inset:0; z-index:60; display:flex; align-items:center; justify-content:center; padding:12px; background:color-mix(in srgb,var(--dsw-alias-bg-base) 64%,transparent); backdrop-filter:blur(2px); }
.dsh-gp-modal-backdrop[data-over-sheet="true"] { z-index:70; }
.dsh-gp-dialog { width:100%; max-width:540px; max-height:calc(100% - 4px); display:flex; flex-direction:column; overflow:hidden; border:1px solid var(--dsw-alias-border-l2); border-radius:14px; background:var(--dsw-alias-bg-overlay); box-shadow:0 16px 42px color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent); }
.dsh-gp-dialog-head { flex:none; display:flex; align-items:center; gap:8px; padding:11px 10px 11px 14px; border-bottom:1px solid var(--dsw-alias-border-l1); }
.dsh-gp-dialog-title { flex:1; min-width:0; font-size:13.5px; font-weight:650; }
.dsh-gp-dialog-body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:12px 14px; display:flex; flex-direction:column; gap:10px; }
.dsh-gp-dialog-foot { flex:none; display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:7px; padding:10px 14px; border-top:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-dialog-note { flex:1; min-width:180px; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.6; }
.dsh-gp-comments { display:flex; flex-direction:column; gap:7px; }
.dsh-gp-comment { padding:8px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-comment-head { display:flex; align-items:center; flex-wrap:wrap; gap:4px 6px; margin-bottom:3px; color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-comment-author { color:var(--dsw-alias-label-primary); font-weight:600; }
.dsh-gp-comment-time { margin-left:auto; font-size:10.5px; white-space:nowrap; }
.dsh-gp-comment-body { color:var(--dsw-alias-label-primary); font-size:12.5px; line-height:1.68; white-space:pre-wrap; overflow-wrap:anywhere; }
.dsh-gp-comment-reply { margin-bottom:4px; color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-comment-links { display:flex; flex-wrap:wrap; align-items:center; gap:4px; margin-top:5px; }
.dsh-gp-comment-links > span { color:var(--dsw-alias-label-secondary); font-size:10.5px; }
.dsh-gp-file-chip { display:inline-flex; align-items:center; gap:3px; max-width:100%; padding:1px 6px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); font-size:10.5px; line-height:1.75; }
.dsh-gp-file-chip:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.dsh-gp-file-chip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-gp-comment-actions { display:flex; align-items:center; gap:8px; margin-top:4px; }
.dsh-gp-composer { margin-top:8px; padding:8px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); display:flex; flex-direction:column; gap:6px; }
.dsh-gp-composer .dsh-gp-textarea { min-height:66px; }
.dsh-gp-replybar { display:flex; align-items:center; gap:6px; padding:4px 7px; border-radius:6px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-gp-replybar span { flex:1; min-width:0; overflow-wrap:anywhere; }
.dsh-gp-composer-foot { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
.dsh-gp-files-toolbar { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:7px; }
.dsh-gp-files { display:flex; flex-direction:column; gap:6px; }
.dsh-gp-file-row { display:flex; align-items:center; gap:8px; padding:7px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-file-icon { flex:none; width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; border-radius:7px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); }
.dsh-gp-file-info { flex:1; min-width:0; }
.dsh-gp-file-name { color:var(--dsw-alias-label-primary); font-size:12px; font-weight:550; line-height:1.5; overflow-wrap:anywhere; }
.dsh-gp-file-meta { margin-top:1px; color:var(--dsw-alias-label-secondary); font-size:10.5px; line-height:1.5; overflow-wrap:anywhere; }
.dsh-gp-file-row .dsh-gp-btn { flex:none; }
.dsh-gp-preview { margin-top:8px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); overflow:hidden; }
.dsh-gp-preview-head { display:flex; align-items:center; gap:6px; padding:6px 8px 6px 10px; border-bottom:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); }
.dsh-gp-preview-title { flex:1; min-width:0; font-size:11.5px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-gp-preview pre { margin:0; padding:10px; max-height:300px; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; font:12px/1.7 Consolas,"Microsoft YaHei UI",monospace; color:var(--dsw-alias-label-primary); }
.dsh-gp-preview-warning { padding:7px 10px; border-bottom:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-state-warn-primary); font-size:11px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; }
.dsh-gp-group { margin-bottom:11px; }
.dsh-gp-group-head { display:flex; align-items:center; gap:6px; padding:2px 2px 5px; color:var(--dsw-alias-label-primary); font-size:12px; font-weight:650; }
.dsh-gp-group-head .dsh-gp-project-key { margin-top:0; }
.dsh-gp-mine-list { display:flex; flex-direction:column; gap:6px; }
.dsh-gp-mine-item { padding:9px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); }
.dsh-gp-mine-main { display:flex; align-items:flex-start; gap:7px; }
.dsh-gp-mine-open { flex:1; min-width:0; padding:0; border:0; background:transparent; color:var(--dsw-alias-label-primary); text-align:left; }
.dsh-gp-mine-title { display:block; font-size:12.5px; line-height:1.6; font-weight:550; overflow-wrap:anywhere; }
.dsh-gp-mine-open:hover .dsh-gp-mine-title { color:var(--dsw-alias-brand-primary); }
.dsh-gp-mine-path { display:block; margin-top:2px; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.55; overflow-wrap:anywhere; }
.dsh-gp-mine-meta { display:flex; align-items:center; flex-wrap:wrap; gap:5px 7px; margin-top:6px; color:var(--dsw-alias-label-secondary); font-size:10.5px; }
.dsh-gp-mine-actions { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
.dsh-gp-check { display:inline-flex; align-items:center; gap:5px; color:var(--dsw-alias-label-secondary); font-size:11.5px; cursor:pointer; user-select:none; white-space:nowrap; }
.dsh-gp-check input { accent-color:var(--dsw-alias-brand-primary); margin:0; }
.dsh-gp-toast { position:absolute; left:12px; right:12px; bottom:13px; z-index:90; display:flex; align-items:flex-start; gap:7px; padding:9px 8px 9px 10px; border:1px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-overlay); color:var(--dsw-alias-label-primary); box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent); font-size:12px; line-height:1.6; }
.dsh-gp-toast[data-kind="error"] { border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 44%,var(--dsw-alias-border-l1)); }
.dsh-gp-toast[data-kind="success"] { border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 44%,var(--dsw-alias-border-l1)); }
.dsh-gp-toast-icon { flex:none; margin-top:2px; color:var(--dsw-alias-brand-primary); }
.dsh-gp-toast[data-kind="error"] .dsh-gp-toast-icon { color:var(--dsw-alias-state-error-primary); }
.dsh-gp-toast[data-kind="success"] .dsh-gp-toast-icon { color:var(--dsw-alias-state-success-primary); }
.dsh-gp-toast-text { flex:1; min-width:0; white-space:pre-wrap; overflow-wrap:anywhere; }
.dsh-gp-mt6 { margin-top:6px; }
.dsh-gp-grow { flex:1; min-width:0; }
@container (max-width: 360px) {
  .dsh-gp-scroll { padding-left:10px; padding-right:10px; }
  .dsh-gp-masthead, .dsh-gp-mainnav { padding-left:10px; padding-right:10px; }
  .dsh-gp-form-grid, .dsh-gp-detail-grid { grid-template-columns:minmax(0,1fr); }
  .dsh-gp-cell-wide { grid-column:auto; }
  .dsh-gp-task-meta .dsh-gp-due, .dsh-gp-task-meta .dsh-gp-chip-high { display:none; }
  .dsh-gp-dialog-body { padding:10px; }
  .dsh-gp-dialog-foot { padding:9px 10px; }
  .dsh-gp-overview-stats .dsh-gp-progress { width:120px; }
  .dsh-gp-sheet-body { padding-left:10px; padding-right:10px; }
}
`;

    function errorMessage(error) {
      if (error instanceof Error && error.message !== '') return error.message;
      if (error && typeof error.message === 'string' && error.message !== '') return error.message;
      if (typeof error === 'string' && error !== '') return error;
      return 'unknown error';
    }

    async function api(method, payload, signal) {
      let response;
      try {
        response = await fetch(API_PREFIX + method, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload ?? {}),
          signal,
        });
      } catch (error) {
        throw new Error('无法连接插件服务：' + errorMessage(error));
      }
      let body = null;
      try { body = await response.json(); } catch { body = null; }
      if (!response.ok || body === null || body.ok !== true) {
        const reason = body !== null && body.error && typeof body.error.message === 'string'
          ? body.error.message
          : 'HTTP ' + response.status;
        throw new Error(reason);
      }
      return body.value;
    }

    // Process-lifetime read cache: it stays in memory while the DSH app is running,
    // including while the panel is hidden or after the tab is closed and reopened.
    // Entries are revalidated once they are older than READ_CACHE_TTL_MS; views show
    // their cached snapshot first and then replace it with the refreshed response.
    const READ_CACHE_TTL_MS = 60 * 1000;
    const READ_CACHE_MAX_ENTRIES = 300;
    const readCache = new Map();
    const inFlightReads = new Map();
    let readCacheEpoch = 0;
    let statusCache = null;
    let lastAuthenticatedKey = null;

    function stableBodyKey(body) {
      if (body === null || typeof body !== 'object') return JSON.stringify(body ?? null);
      if (Array.isArray(body)) return '[' + body.map(stableBodyKey).join(',') + ']';
      return '{' + Object.keys(body).sort().map(key => JSON.stringify(key) + ':' + stableBodyKey(body[key])).join(',') + '}';
    }

    function pruneReadCache() {
      while (readCache.size > READ_CACHE_MAX_ENTRIES) {
        const oldest = readCache.keys().next();
        if (oldest.done) break;
        readCache.delete(oldest.value);
      }
    }

    /** Cached value regardless of age, used to paint the last view immediately on reopen. */
    function peekRead(endpoint, body) {
      const entry = readCache.get(endpoint + '|' + stableBodyKey(body ?? {}));
      return entry ? entry.value : undefined;
    }

    function invalidateReadCache() {
      readCacheEpoch += 1;
      readCache.clear();
      inFlightReads.clear();
    }

    function read(endpoint, body) {
      const safeBody = body ?? {};
      const key = endpoint + '|' + stableBodyKey(safeBody);
      const cached = readCache.get(key);
      if (cached && Date.now() - cached.at < READ_CACHE_TTL_MS) return Promise.resolve(cached.value);
      const pending = inFlightReads.get(key);
      if (pending && pending.epoch === readCacheEpoch) return pending.promise;
      const epoch = readCacheEpoch;
      const request = api('read', { endpoint, body: safeBody }).then(value => {
        if (epoch === readCacheEpoch) {
          if (readCache.has(key)) readCache.delete(key);
          readCache.set(key, { value, at: Date.now() });
          pruneReadCache();
        }
        return value;
      }).finally(() => {
        const current = inFlightReads.get(key);
        if (current && current.promise === request) inFlightReads.delete(key);
      });
      inFlightReads.set(key, { epoch, promise: request });
      return request;
    }

    async function write(endpoint, body) {
      const result = await api('write', { endpoint, body: body ?? {} });
      // Any successful write may change lists, progress, comments or files; drop
      // every cached read so the follow-up reload sees the new server state.
      if (result && result.status === 'submitted') invalidateReadCache();
      return result;
    }

    function identityKeyOf(info) {
      const identity = info && info.identity ? info.identity : {};
      return [identity.gateway, identity.tenantId, identity.userId, identity.username].map(value => value == null ? '' : String(value)).join('|');
    }

    /** Last verified login, even if stale, so a hidden/reopened panel can render at once. */
    function peekStatus() {
      return statusCache ? statusCache.value : null;
    }

    function statusIsFresh() {
      return Boolean(statusCache && Date.now() - statusCache.at < READ_CACHE_TTL_MS);
    }

    function clearStatusCache() {
      // Keep lastAuthenticatedKey so a forced refresh still notices an account switch.
      statusCache = null;
    }

    async function getStatus(force) {
      if (!force && statusIsFresh()) return statusCache.value;
      const info = await api('status', {});
      // Only a verified login is cached; failures are checked again next time.
      statusCache = info && info.authenticated ? { value: info, at: Date.now() } : null;
      return info;
    }

    /** Aggregate cached project/list pages into the shape the project list renders. */
    function peekProjectsSnapshot() {
      const all = [];
      let total = 0;
      let myUnfinishedCount = 0;
      for (let page = 1; page <= 200; page += 1) {
        const result = peekRead('project/list', { pageSize: 200, page });
        if (result === undefined) return null;
        const items = Array.isArray(result && result.items) ? result.items : [];
        all.push(...items);
        total = Number(result && result.total) || all.length;
        myUnfinishedCount = Number(result && result.myUnfinishedCount) || 0;
        if (items.length === 0 || all.length >= total) break;
      }
      return { projects: all, meta: { total, myUnfinishedCount } };
    }

    /** Project detail plus every cached task page, or null when any part is missing. */
    function peekWorkspaceSnapshot(projectId) {
      const detail = peekRead('project/get', { projectId });
      if (detail === undefined) return null;
      const tasks = [];
      for (let page = 1; page <= 100; page += 1) {
        const result = peekRead('task/query', { projectId, page, pageSize: 500 });
        if (result === undefined) return null;
        const items = Array.isArray(result && result.items) ? result.items : [];
        tasks.push(...items);
        const total = Number(result && result.total) || 0;
        if (items.length === 0 || tasks.length >= total) break;
      }
      return { detail, tasks };
    }

    function peekCommentsSnapshot(projectId, taskId) {
      const params = { projectId, pageSize: 50 };
      if (taskId) params.taskId = taskId;
      const result = peekRead('comment/list', params);
      if (result === undefined) return null;
      return {
        items: Array.isArray(result && result.items) ? result.items : [],
        total: Number(result && result.total) || 0,
        hasMoreBefore: Boolean(result && result.hasMoreBefore),
      };
    }

    function peekAttachmentsSnapshot(projectId, taskId) {
      const result = peekRead('attachment/list', taskId ? { projectId, taskId } : { projectId });
      if (result === undefined) return null;
      return { items: Array.isArray(result && result.items) ? result.items : [] };
    }

    function peekMineSnapshot(includeDone) {
      const allItems = [];
      const merged = new Map();
      let count = 0;
      for (let page = 1; page <= 200; page += 1) {
        const result = peekRead('mine/list', { includeDone, page, pageSize: 500 });
        if (result === undefined) return null;
        const list = Array.isArray(result && result.items) ? result.items : [];
        const pageGroups = Array.isArray(result && result.groups) ? result.groups : [];
        allItems.push(...list);
        count = Number(result && result.total) || allItems.length;
        for (const group of pageGroups) {
          if (!merged.has(group.projectId)) merged.set(group.projectId, { ...group, items: [] });
          merged.get(group.projectId).items.push(...(Array.isArray(group.items) ? group.items : []));
        }
        if (list.length === 0 || allItems.length >= count) break;
      }
      return { groups: [...merged.values()], itemsCount: allItems.length, total: count };
    }

    function fill(template, vars) {
      let text = template;
      for (const key of Object.keys(vars ?? {})) text = text.split('{' + key + '}').join(String(vars[key]));
      return text;
    }

    function shortId(id) {
      if (typeof id !== 'string') return '';
      return id.replace(/-/g, '').slice(0, 8);
    }

    function formatBytes(value) {
      const size = Number(value);
      if (!Number.isFinite(size) || size < 0) return '';
      if (size < 1024) return size + ' B';
      if (size < 1024 * 1024) return (size / 1024).toFixed(size < 10240 ? 1 : 0) + ' KB';
      if (size < 1024 * 1024 * 1024) return (size / 1024 / 1024).toFixed(1) + ' MB';
      return (size / 1024 / 1024 / 1024).toFixed(1) + ' GB';
    }

    function formatTime(t, value) {
      if (!value) return t('time.unknown');
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return String(value);
      try { return date.toLocaleString(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }); }
      catch { return date.toLocaleString(); }
    }

    function todayString() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + d;
    }

    function isOverdue(task) {
      return Boolean(task && task.due && task.status !== 'done' && String(task.due).slice(0, 10) < todayString());
    }

    function actorLabel(id, auth, t) {
      if (!id) return t('common.unknown');
      if (auth && auth.identity && auth.identity.userId === id) {
        return t('common.me') + (auth.identity.username ? ' · ' + auth.identity.username : '');
      }
      return t('common.user') + ' ' + shortId(id);
    }

    function indexTasks(tasks) {
      const list = Array.isArray(tasks) ? tasks : [];
      const children = new Map();
      const ids = new Set(list.map(task => task.id));
      for (const task of list) {
        let key = task.parentId || ROOT_KEY;
        if (!ids.has(key)) key = ROOT_KEY;
        if (!children.has(key)) children.set(key, []);
        children.get(key).push(task);
      }
      const ordered = [];
      const seen = new Set();
      const walk = (parentKey, depth) => {
        for (const task of children.get(parentKey) || []) {
          if (seen.has(task.id)) continue;
          seen.add(task.id);
          ordered.push({ task, depth });
          walk(task.id, depth + 1);
        }
      };
      walk(ROOT_KEY, 0);
      for (const task of list) {
        if (seen.has(task.id)) continue;
        seen.add(task.id);
        ordered.push({ task, depth: 0 });
        walk(task.id, 1);
      }
      return { children, ordered };
    }

    function descendantIds(tasks, rootId) {
      const result = new Set([rootId]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const task of tasks || []) {
          if (task.parentId && result.has(task.parentId) && !result.has(task.id)) {
            result.add(task.id);
            changed = true;
          }
        }
      }
      return result;
    }

    function statusOf(task) {
      return STATUSES.includes(task && task.status) ? task.status : 'todo';
    }

    function progressPercent(progress) {
      const total = Number(progress && progress.total) || 0;
      const done = Number(progress && progress.done) || 0;
      if (total <= 0) return 0;
      return Math.max(0, Math.min(100, Math.round(done / total * 100)));
    }

    function cx(...parts) {
      return parts.filter(Boolean).join(' ');
    }

    function useEscape(active, handler) {
      const saved = useRef(handler);
      saved.current = handler;
      useEffect(() => {
        if (!active) return undefined;
        const onKey = event => {
          if (event.key !== 'Escape') return;
          if (event.target && event.target.tagName === 'SELECT') return;
          event.preventDefault();
          event.stopPropagation();
          saved.current();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
      }, [active]);
    }

    /**
     * Keep keyboard focus inside an overlay while it owns the surface, and
     * restore the trigger only when the overlay actually unmounts. `enabled`
     * pauses the trap for a covered sheet without moving focus away from the
     * dialog stacked above it.
     */
    function useFocusScope(containerRef, enabled) {
      const previousFocus = useRef(null);
      useEffect(() => {
        previousFocus.current = document.activeElement;
        const root = containerRef.current;
        if (root) {
          const preferred = root.querySelector('[data-autofocus]');
          const target = preferred || root;
          if (typeof target.focus === 'function') target.focus({ preventScroll: true });
        }
        return () => {
          const previous = previousFocus.current;
          if (previous && previous !== document.body && typeof previous.focus === 'function' && document.contains(previous)) {
            try { previous.focus({ preventScroll: true }); } catch { /* the trigger may have been removed */ }
          }
        };
      }, [containerRef]);
      useEffect(() => {
        if (!enabled) return undefined;
        const root = containerRef.current;
        if (!root) return undefined;
        const selector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
        const onKey = event => {
          if (event.key !== 'Tab') return;
          const focusable = [...root.querySelectorAll(selector)].filter(node => node.getClientRects().length > 0);
          if (focusable.length === 0) { event.preventDefault(); root.focus(); return; }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (event.shiftKey) {
            if (active === first || !root.contains(active)) { event.preventDefault(); last.focus(); }
          } else if (active === last || !root.contains(active)) {
            event.preventDefault(); first.focus();
          }
        };
        document.addEventListener('keydown', onKey, true);
        return () => document.removeEventListener('keydown', onKey, true);
      }, [containerRef, enabled]);
    }

    function iconNode(size, children, extra) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
        focusable: 'false', ...(extra || {}),
      }, children);
    }

    const IconProject = ({ size = 16 }) => iconNode(size, [
      h('rect', { key: 'a', x: 4, y: 5, width: 16, height: 15, rx: 3 }),
      h('path', { key: 'b', d: 'M9 5V3.8h6V5M8.5 11h7M8.5 15h4' }),
    ]);
    const IconPlus = ({ size = 16 }) => iconNode(size, h('path', { d: 'M12 5v14M5 12h14' }));
    const IconSearch = ({ size = 15 }) => iconNode(size, [h('circle', { key: 'a', cx: 11, cy: 11, r: 6.5 }), h('path', { key: 'b', d: 'm16 16 4 4' })]);
    const IconRefresh = ({ size = 16 }) => iconNode(size, [h('path', { key: 'a', d: 'M20 7v5h-5M4 17v-5h5' }), h('path', { key: 'b', d: 'M6.1 8.3A7 7 0 0 1 18.7 9M17.9 15.7A7 7 0 0 1 5.3 15' })]);
    const IconArrowLeft = ({ size = 16 }) => iconNode(size, h('path', { d: 'M19 12H5m6-6-6 6 6 6' }));
    const IconChevronRight = ({ size = 14 }) => iconNode(size, h('path', { d: 'm9 5 7 7-7 7' }));
    const IconChevronDown = ({ size = 14 }) => iconNode(size, h('path', { d: 'm5 9 7 7 7-7' }));
    const IconClose = ({ size = 16 }) => iconNode(size, h('path', { d: 'M6 6l12 12M18 6 6 18' }));
    const IconList = ({ size = 15 }) => iconNode(size, [h('path', { key: 'a', d: 'M8 6h12M8 12h12M8 18h12' }), h('path', { key: 'b', d: 'M4 6h.01M4 12h.01M4 18h.01', strokeWidth: 2.6 })]); 
    const IconColumns = ({ size = 15 }) => iconNode(size, [h('rect', { key: 'a', x: 4, y: 5, width: 4.5, height: 14, rx: 1.2 }), h('rect', { key: 'b', x: 9.75, y: 5, width: 4.5, height: 10, rx: 1.2 }), h('rect', { key: 'c', x: 15.5, y: 5, width: 4.5, height: 7, rx: 1.2 })]);
    const IconMessage = ({ size = 15 }) => iconNode(size, [h('path', { key: 'a', d: 'M20 15a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z' }), h('path', { key: 'b', d: 'M8.5 8.5h7M8.5 12h4.5' })]);
    const IconFile = ({ size = 15 }) => iconNode(size, [h('path', { key: 'a', d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' }), h('path', { key: 'b', d: 'M14 3v5h5M8.5 13h7M8.5 17h4.5' })]);
    const IconCheck = ({ size = 16 }) => iconNode(size, h('path', { d: 'm5 12.5 4.3 4.3L19 7' }));
    const IconCopy = ({ size = 14 }) => iconNode(size, [h('rect', { key: 'a', x: 8, y: 8, width: 12, height: 12, rx: 2 }), h('path', { key: 'b', d: 'M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2' })]);
    const IconUpload = ({ size = 15 }) => iconNode(size, [h('path', { key: 'a', d: 'M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5' }), h('path', { key: 'b', d: 'M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3' })]);
    const IconInfo = ({ size = 15 }) => iconNode(size, [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 11v5M12 7.7h.01', strokeWidth: 2.2 })]);
    const IconAlert = ({ size = 15 }) => iconNode(size, [h('path', { key: 'a', d: 'M12 3.5 2.8 19h18.4z' }), h('path', { key: 'b', d: 'M12 9.5v4M12 16.5h.01', strokeWidth: 2.2 })]);
    const IconInbox = ({ size = 19 }) => iconNode(size, [h('path', { key: 'a', d: 'M4 13.5 6.2 5.8A2 2 0 0 1 8.1 4.4h7.8a2 2 0 0 1 1.9 1.4L20 13.5' }), h('path', { key: 'b', d: 'M4 13.5h4.2l1.6 2.7h4.4l1.6-2.7H20v4.3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z' })]);
    const IconUser = ({ size = 15 }) => iconNode(size, [h('circle', { key: 'a', cx: 12, cy: 8, r: 3.6 }), h('path', { key: 'b', d: 'M4.8 20a7.2 7.2 0 0 1 14.4 0' })]);

    function Spinner({ small }) {
      return h('span', { className: cx('dsh-gp-spinner', small && 'dsh-gp-spinner-sm'), 'aria-hidden': 'true' });
    }

    function ErrorBanner({ message, onRetry, retryLabel }) {
      return h('div', { className: 'dsh-gp-banner dsh-gp-banner-error', role: 'alert' },
        h(IconAlert, { size: 15 }),
        h('div', { className: 'dsh-gp-banner-text' }, message),
        onRetry ? h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', onClick: onRetry }, retryLabel) : null
      );
    }

    function LoadingState({ label }) {
      return h('div', { className: 'dsh-gp-state' }, h(Spinner), h('span', null, label));
    }

    function EmptyState({ title, desc, action }) {
      return h('div', { className: 'dsh-gp-state' },
        h('span', { className: 'dsh-gp-state-icon' }, h(IconInbox, { size: 20 })),
        h('div', { className: 'dsh-gp-state-title' }, title),
        desc ? h('div', { className: 'dsh-gp-state-desc' }, desc) : null,
        action || null
      );
    }

    function Progress({ progress, title }) {
      const pct = progressPercent(progress);
      const done = Number(progress && progress.done) || 0;
      const total = Number(progress && progress.total) || 0;
      return h('div', { className: 'dsh-gp-progress', title: title || undefined },
        h('div', { className: 'dsh-gp-progress-track' },
          h('div', { className: 'dsh-gp-progress-fill', style: { width: pct + '%' }, 'data-complete': String(total > 0 && done >= total) })),
        h('span', { className: 'dsh-gp-progress-text' }, done + ' / ' + total)
      );
    }

    function StatusChip({ kind, value, label }) {
      return h('span', { className: 'dsh-gp-chip dsh-gp-chip-' + value }, label);
    }

    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }

    const CONFIRM_ACTIONS = [
      'project/create', 'project/settings', 'task/create', 'task/update', 'task/move', 'task/create-batch',
      'comment/create', 'attachment/upload', 'trash/delete', 'trash/restore',
    ];

    function confirmText(t, kind, action, fallback) {
      if (typeof action === 'string' && CONFIRM_ACTIONS.includes(action)) {
        const key = 'confirm.' + kind + '.' + action;
        const value = t(key);
        if (typeof value === 'string' && value !== '' && value !== key) return value;
      }
      if (kind === 'title' && typeof fallback === 'string' && fallback.trim() !== '') return fallback;
      return t(kind === 'title' ? 'confirm.title.default' : 'confirm.approve.default');
    }

    const CONFIRM_CSS = `
.dsh-gp-confirm-rows { display:flex; flex-direction:column; }
.dsh-gp-confirm-row { display:grid; grid-template-columns:max-content minmax(0,1fr); gap:10px; align-items:start; padding:6px 0; font-size:13px; line-height:1.6; }
.dsh-gp-confirm-row + .dsh-gp-confirm-row { border-top:1px solid var(--dsw-alias-border-l1); }
.dsh-gp-confirm-label { color:var(--dsw-alias-label-secondary); white-space:nowrap; }
.dsh-gp-confirm-value { min-width:0; color:var(--dsw-alias-label-primary); white-space:pre-wrap; overflow-wrap:anywhere; }
.dsh-gp-confirm-error { margin-bottom:8px; padding:7px 9px; border-radius:8px; background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent); color:var(--dsw-alias-state-error-primary); font-size:12px; line-height:1.6; white-space:pre-wrap; overflow-wrap:anywhere; }
`;

    /**
     * Always-mounted overlay that receives pending write confirmations from the
     * Host and renders them with DSH's own Modal and Button components. It only
     * shows the human-readable rows prepared by the project script.
     */
    function ConfirmHost({ t }) {
      const [pending, setPending] = useState(null);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [tick, setTick] = useState(0);
      const busyRef = useRef(false);
      const pendingRef = useRef(null);
      pendingRef.current = pending;

      useEffect(() => {
        if (pending) return undefined;
        let cancelled = false;
        let retryTimer = null;
        const controller = new AbortController();
        (async () => {
          try {
            const result = await api('confirm/wait', {}, controller.signal);
            if (cancelled) return;
            if (result && result.pending && typeof result.pending.id === 'string') {
              setError('');
              setPending(result.pending);
            } else if (!cancelled) {
              setTick(value => value + 1);
            }
          } catch {
            if (cancelled) return;
            retryTimer = setTimeout(() => { if (!cancelled) setTick(value => value + 1); }, 3000);
          }
        })();
        return () => {
          cancelled = true;
          if (retryTimer) clearTimeout(retryTimer);
          controller.abort();
        };
      }, [pending, tick]);

      useEffect(() => {
        if (!pending) return undefined;
        const expiresAt = Number(pending.expiresAt);
        if (!Number.isFinite(expiresAt)) return undefined;
        const remaining = expiresAt - Date.now();
        if (remaining <= 0) { setPending(null); return undefined; }
        const timer = setTimeout(() => {
          if (!busyRef.current) { setError(''); setPending(null); }
        }, remaining + 300);
        return () => clearTimeout(timer);
      }, [pending]);

      const decide = async approved => {
        const current = pendingRef.current;
        if (!current || busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        setError('');
        try {
          await api('confirm/reply', { id: current.id, approved: approved === true });
          busyRef.current = false;
          setBusy(false);
          setPending(null);
        } catch (err) {
          busyRef.current = false;
          setBusy(false);
          setError(errorMessage(err));
        }
      };

      const rows = pending && Array.isArray(pending.rows)
        ? pending.rows.filter(row => row && typeof row.label === 'string' && typeof row.value === 'string' && row.label.trim() !== '' && row.value.trim() !== '')
        : [];
      return h(Fragment, null,
        h('style', null, CONFIRM_CSS),
        h(DshModal, {
          open: Boolean(pending),
          onClose: () => { if (!busyRef.current) decide(false); },
          title: pending ? confirmText(t, 'title', pending.action, pending.title) : '',
          closeLabel: t('common.close'),
          footer: pending ? h(Fragment, null,
            h(DshButton, { variant: 'outline', disabled: busy, onClick: () => decide(false) }, t('common.cancel')),
            h(DshButton, { variant: 'primary', disabled: busy, onClick: () => decide(true) }, busy ? t('confirm.submitting') : confirmText(t, 'approve', pending.action, pending.title))
          ) : undefined,
        },
          pending ? h(Fragment, null,
            error ? h('div', { className: 'dsh-gp-confirm-error', role: 'alert' }, error) : null,
            rows.length > 0 ? h('div', { className: 'dsh-gp-confirm-rows' },
              rows.map((row, index) => h('div', { key: String(index), className: 'dsh-gp-confirm-row' },
                h('span', { className: 'dsh-gp-confirm-label' }, row.label),
                h('span', { className: 'dsh-gp-confirm-value' }, row.value)
              ))
            ) : null
          ) : null
        )
      );
    }

    /**
     * Status chip that opens a small status menu on hover, focus, or tap.
     * Choosing a different status goes through the normal move flow (and its
     * DSH confirmation) provided by the caller.
     */
    function StatusSwitcher({ t, task, status, onMove, busy, align }) {
      const [open, setOpen] = useState(false);
      const wrapRef = useRef(null);
      const closeTimer = useRef(null);
      const alive = useRef(true);
      useEffect(() => () => {
        alive.current = false;
        if (closeTimer.current) clearTimeout(closeTimer.current);
      }, []);
      useEffect(() => {
        if (!open) return undefined;
        const onPointer = event => {
          if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = event => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          setOpen(false);
        };
        document.addEventListener('pointerdown', onPointer, true);
        document.addEventListener('keydown', onKey, true);
        return () => {
          document.removeEventListener('pointerdown', onPointer, true);
          document.removeEventListener('keydown', onKey, true);
        };
      }, [open]);
      const cancelHide = () => {
        if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
      };
      const reveal = () => { cancelHide(); setOpen(true); };
      const hideLater = () => {
        cancelHide();
        closeTimer.current = setTimeout(() => {
          closeTimer.current = null;
          if (alive.current) setOpen(false);
        }, 180);
      };
      const choose = target => {
        if (target === status || busy) return;
        setOpen(false);
        onMove(task, target);
      };
      return h('span', {
        ref: wrapRef, className: 'dsh-gp-status-switch',
        onMouseEnter: reveal, onMouseLeave: hideLater, onFocusCapture: reveal,
        onBlur: event => {
          if (!wrapRef.current || !wrapRef.current.contains(event.relatedTarget)) setOpen(false);
        },
        onKeyDown: event => {
          if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) { event.preventDefault(); setOpen(true); }
        },
      },
        h('button', {
          type: 'button', className: 'dsh-gp-status-trigger dsh-gp-chip dsh-gp-chip-' + status,
          title: t('task.changeStatus'),
          'aria-label': t('task.status') + '：' + t('status.' + status) + '，' + t('task.changeStatus'),
          'aria-haspopup': 'menu', 'aria-expanded': String(open), disabled: busy,
          onClick: reveal,
        },
          busy ? h(Spinner, { small: true }) : null,
          t('status.' + status),
          h('span', { className: 'dsh-gp-status-caret', 'aria-hidden': 'true' }, h(IconChevronDown, { size: 10 }))
        ),
        open ? h('span', { className: 'dsh-gp-status-pop' + (align === 'left' ? ' dsh-gp-status-pop-left' : ''), role: 'menu', 'aria-label': t('task.changeStatus') },
          STATUSES.map(value => {
            const current = value === status;
            return h('button', {
              key: value, type: 'button', role: 'menuitemradio', 'aria-checked': String(current),
              className: 'dsh-gp-status-option', disabled: current || Boolean(busy),
              onClick: event => { event.stopPropagation(); choose(value); },
            },
              h('span', { className: 'dsh-gp-status-check', 'aria-hidden': 'true' }, current ? h(IconCheck, { size: 11 }) : null),
              h('span', { className: 'dsh-gp-status-dot dsh-gp-status-dot-' + value, 'aria-hidden': 'true' }),
              h('span', null, t('status.' + value))
            );
          })
        ) : null
      );
    }

    function AuthView({ t, auth, checking, error, onRetry }) {
      const [copied, setCopied] = useState(false);
      const [copyFailed, setCopyFailed] = useState(false);
      const [captchaId, setCaptchaId] = useState('');
      useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 2400);
        return () => clearTimeout(timer);
      }, [copied]);
      if (checking && !auth) {
        return h('div', { className: 'dsh-gp-auth' }, h('div', { className: 'dsh-gp-auth-card' },
          h('div', { className: 'dsh-gp-auth-icon' }, h(Spinner)),
          h('h2', { className: 'dsh-gp-auth-title' }, t('auth.checkingTitle')),
          h('p', { className: 'dsh-gp-auth-desc' }, t('auth.checkingDesc'))
        ));
      }
      if (error && (!auth || !auth.authenticated)) {
        return h('div', { className: 'dsh-gp-auth' }, h('div', { className: 'dsh-gp-auth-card', role: 'alert' },
          h('div', { className: 'dsh-gp-auth-icon', style: { color: 'var(--dsw-alias-state-error-primary)' } }, h(IconAlert, { size: 20 })),
          h('h2', { className: 'dsh-gp-auth-title' }, t('auth.errorTitle')),
          h('p', { className: 'dsh-gp-auth-desc' }, error),
          h('div', { className: 'dsh-gp-auth-actions' },
            h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary', disabled: checking, onClick: onRetry },
              checking ? h(Spinner, { small: true }) : h(IconRefresh, { size: 14 }), t('common.retry')
            )
          )
        ));
      }
      const setup = auth && auth.setup ? auth.setup : {};
      const baseCommand = typeof setup.loginCommand === 'string' ? setup.loginCommand : '';
      const captcha = captchaId.trim().replace(/'/g, "''");
      const command = baseCommand ? baseCommand + (captcha ? " --captcha-id '" + captcha + "'" : '') : '';
      const reason = auth && typeof auth.reason === 'string' ? auth.reason : '';
      const onCopy = async () => {
        const ok = await copyText(command);
        setCopied(ok);
        setCopyFailed(!ok);
      };
      return h('div', { className: 'dsh-gp-auth' },
        h('div', { className: 'dsh-gp-auth-card' },
          h('div', { className: 'dsh-gp-auth-icon' }, h(IconProject, { size: 22 })),
          h('h2', { className: 'dsh-gp-auth-title' }, t('auth.title')),
          h('p', { className: 'dsh-gp-auth-desc' }, t('auth.desc')),
          h('ol', { className: 'dsh-gp-steps' },
            h('li', null, t('auth.step1')),
            h('li', null,
              h('div', { className: 'dsh-gp-grow' },
                h('div', null, t('auth.step2')),
                h('div', { className: 'dsh-gp-command-head' },
                  h('span', null, t('auth.command')),
                  h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', disabled: !command, onClick: onCopy },
                    copied ? h(IconCheck, { size: 13 }) : h(IconCopy, { size: 13 }),
                    copied ? t('common.copied') : t('auth.copy'))
                ),
                h('div', { className: 'dsh-gp-command', role: 'textbox', 'aria-readonly': 'true', 'aria-label': t('auth.command') }, command || '—'),
                copied ? h('div', { className: 'dsh-gp-section-hint', role: 'status', style: { marginTop: '4px' } }, t('auth.copySuccess')) : null,
                copyFailed ? h('div', { className: 'dsh-gp-section-hint', role: 'alert', style: { marginTop: '4px', color: 'var(--dsw-alias-state-error-primary)' } }, t('common.copyFailed')) : null,
                h('div', { className: 'dsh-gp-section-hint', style: { marginTop: '4px' } }, t('auth.terminalHint')),
                h('label', { className: 'dsh-gp-field', style: { marginTop: '9px' } },
                  h('span', null, t('auth.captchaLabel')),
                  h('input', {
                    type: 'text', className: 'dsh-gp-input', value: captchaId, autoComplete: 'off', spellCheck: false,
                    placeholder: t('auth.captchaPlaceholder'),
                    onChange: event => { setCaptchaId(event.target.value); setCopied(false); setCopyFailed(false); },
                  })
                )
              )
            ),
            h('li', null, t('auth.step3'))
          ),
          h('div', { className: 'dsh-gp-auth-actions' },
            h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary', disabled: checking, onClick: onRetry },
              checking ? h(Spinner, { small: true }) : h(IconCheck, { size: 15 }),
              checking ? t('auth.checking') : t('auth.check')
            )
          ),
          reason ? h('div', { className: 'dsh-gp-auth-reason' }, t('auth.reason') + '\n' + reason) : null,
          h('p', { className: 'dsh-gp-auth-note' }, h(IconInfo, { size: 14 }), h('span', null, t('auth.note')))
        )
      );
    }

    function ProjectCard({ item, t, onOpen }) {
      const done = Number(item.progress && item.progress.done) || 0;
      const totalTasks = Number(item.progress && item.progress.total) || 0;
      const role = item.role === 'owner' ? 'owner' : 'member';
      return h('button', { type: 'button', className: 'dsh-gp-project-card', onClick: () => onOpen(item) },
        h('div', { className: 'dsh-gp-project-head' },
          h('div', { style: { minWidth: 0 } },
            h('div', { className: 'dsh-gp-project-name' }, item.name),
            h('div', { className: 'dsh-gp-project-key' }, item.projectKey || '')
          ),
          h(StatusChip, { value: PROJECT_STATUSES.includes(item.status) ? item.status : 'planned', label: t('status.' + (PROJECT_STATUSES.includes(item.status) ? item.status : 'planned')) })
        ),
        item.summary ? h('p', { className: 'dsh-gp-project-summary' }, item.summary) : null,
        h('div', { className: 'dsh-gp-project-foot' },
          h('div', { className: 'dsh-gp-progress', title: t('projects.progress') },
            h('div', { className: 'dsh-gp-progress-track' },
              h('div', { className: 'dsh-gp-progress-fill', style: { width: progressPercent(item.progress) + '%' }, 'data-complete': String(totalTasks > 0 && done >= totalTasks) })),
            h('span', { className: 'dsh-gp-progress-text' }, done + ' / ' + totalTasks)
          ),
          h('span', null, t(role === 'owner' ? 'projects.roleOwner' : 'projects.roleMember')),
          item.myUnfinished > 0 ? h('span', { className: 'dsh-gp-chip dsh-gp-chip-warn' }, fill(t('projects.myUnfinishedBadge'), { count: item.myUnfinished })) : null
        )
      );
    }

    function ProjectList({ t, projects, meta, phase, error, onOpen, onRetry, onNew }) {
      const [query, setQuery] = useState('');
      const [status, setStatus] = useState('all');
      const filtered = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        return projects.filter(item => {
          if (status !== 'all' && item.status !== status) return false;
          if (!keyword) return true;
          return [item.name, item.projectKey, item.summary].some(value => typeof value === 'string' && value.toLowerCase().includes(keyword));
        });
      }, [projects, query, status]);
      const filtering = query.trim() !== '' || status !== 'all';
      const total = Number(meta.total) || projects.length;
      const open = Number(meta.myUnfinishedCount) || 0;
      return h(Fragment, null,
        h('div', { className: 'dsh-gp-toolbar' },
          h('div', { className: 'dsh-gp-search' },
            h(IconSearch, { size: 15 }),
            h('input', { type: 'search', className: 'dsh-gp-input', value: query, onChange: event => setQuery(event.target.value), placeholder: t('projects.search'), 'aria-label': t('projects.search') })
          ),
          h('select', { className: 'dsh-gp-select dsh-gp-filter', value: status, onChange: event => setStatus(event.target.value), 'aria-label': t('projects.statusAll') },
            h('option', { value: 'all' }, t('projects.statusAll')),
            PROJECT_STATUSES.map(value => h('option', { key: value, value }, t('status.' + value)))
          ),
          h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary', onClick: onNew }, h(IconPlus, { size: 15 }), t('projects.new'))
        ),
        phase === 'ready' || projects.length > 0 ? h('div', { className: 'dsh-gp-stats' },
          h('span', null, h('strong', null, total), ' ' + t('projects.total')),
          h('span', null, t('projects.myUnfinished') + ' · ', h('strong', null, open))
        ) : null,
        error ? h(ErrorBanner, { message: error, onRetry, retryLabel: t('common.retry') }) : null,
        phase === 'loading' && projects.length === 0
          ? h(LoadingState, { label: t('projects.loading') })
          : phase === 'error' && projects.length === 0
            ? null
            : filtered.length === 0
              ? filtering && projects.length > 0
                ? h(EmptyState, { title: t('projects.noMatch'), desc: null, action: h('button', { type: 'button', className: 'dsh-gp-btn', onClick: () => { setQuery(''); setStatus('all'); } }, t('projects.clearFilter')) })
                : h(EmptyState, { title: t('projects.emptyTitle'), desc: t('projects.emptyDesc'), action: h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary', onClick: onNew }, h(IconPlus, { size: 15 }), t('projects.new')) })
              : h('div', { className: 'dsh-gp-project-list' },
                  filtered.map(item => h(ProjectCard, { key: item.id, item, t, onOpen })),
                  total > projects.length ? h('div', { className: 'dsh-gp-section-hint', style: { padding: '4px 2px' } }, fill(t('projects.truncated'), { shown: projects.length, total })) : null
                )
      );
    }

    function NewProjectDialog({ t, onClose, onSaved, notify }) {
      const [name, setName] = useState('');
      const [summary, setSummary] = useState('');
      const [description, setDescription] = useState('');
      const [start, setStart] = useState('');
      const [due, setDue] = useState('');
      const [status, setStatus] = useState('active');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const dialogRef = useRef(null);
      useEscape(!busy, onClose);
      useFocusScope(dialogRef, true);
      const submit = async event => {
        event.preventDefault();
        const title = name.trim();
        if (!title) { setError(t('form.nameRequired')); return; }
        if (start && due && start > due) { setError(t('form.dateOrder')); return; }
        setBusy(true);
        setError('');
        try {
          const body = { name: title, status };
          if (summary.trim()) body.summary = summary.trim();
          if (description.trim()) body.description = description.trim();
          if (start) body.start = start;
          if (due) body.due = due;
          const result = await write('project/create', body);
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          notify('success', t('newProject.success'));
          onSaved(result.data);
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      };
      return h('div', { className: 'dsh-gp-modal-backdrop' },
        h('form', { ref: dialogRef, tabIndex: -1, className: 'dsh-gp-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('newProject.title'), onSubmit: submit },
          h('div', { className: 'dsh-gp-dialog-head' },
            h('div', { className: 'dsh-gp-dialog-title' }, t('newProject.title')),
            h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', 'aria-label': t('common.close'), disabled: busy, onClick: onClose }, h(IconClose, { size: 15 }))
          ),
          h('div', { className: 'dsh-gp-dialog-body' },
            error ? h(ErrorBanner, { message: error }) : null,
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('newProject.name')),
              h('input', { className: 'dsh-gp-input', value: name, maxLength: 64, 'data-autofocus': 'true', required: true, placeholder: t('newProject.namePlaceholder'), onChange: event => setName(event.target.value) })
            ),
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('newProject.summary'), h('span', { className: 'dsh-gp-optional' }, '· ' + t('common.optional'))),
              h('input', { className: 'dsh-gp-input', value: summary, maxLength: 300, placeholder: t('newProject.summaryPlaceholder'), onChange: event => setSummary(event.target.value) })
            ),
            h('div', { className: 'dsh-gp-form-grid' },
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('project.start')),
                h('input', { type: 'date', className: 'dsh-gp-input', value: start, onChange: event => setStart(event.target.value) })
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('project.due')),
                h('input', { type: 'date', className: 'dsh-gp-input', value: due, onChange: event => setDue(event.target.value) })
              )
            ),
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('newProject.status')),
              h('select', { className: 'dsh-gp-select', value: status, onChange: event => setStatus(event.target.value) },
                PROJECT_STATUSES.map(value => h('option', { key: value, value }, t('status.' + value)))
              )
            ),
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('newProject.description'), h('span', { className: 'dsh-gp-optional' }, '· ' + t('common.optional'))),
              h('textarea', { className: 'dsh-gp-textarea', value: description, placeholder: t('newProject.descriptionPlaceholder'), onChange: event => setDescription(event.target.value) })
            )
          ),
          h('div', { className: 'dsh-gp-dialog-foot' },
            h('div', { className: 'dsh-gp-dialog-note' }, t('newProject.hint')),
            h('button', { type: 'button', className: 'dsh-gp-btn', disabled: busy, onClick: onClose }, t('common.cancel')),
            h('button', { type: 'submit', className: 'dsh-gp-btn dsh-gp-btn-primary', disabled: busy },
              busy ? h(Spinner, { small: true }) : h(IconPlus, { size: 15 }),
              busy ? t('form.submitting') : t('newProject.submit')
            )
          )
        )
      );
    }

    function App(props) {
      const t = typeof props.t === 'function' ? props.t : key => zh[key] || key;
      // Paint the last authenticated view immediately while this DSH process still holds it.
      const [boot] = useState(() => {
        const cached = peekStatus();
        const snapshot = cached && cached.authenticated ? peekProjectsSnapshot() : null;
        return { auth: cached, snapshot, fresh: statusIsFresh() };
      });
      const [auth, setAuth] = useState(boot.auth);
      const [checking, setChecking] = useState(!(boot.auth && boot.fresh));
      const [loadError, setLoadError] = useState('');
      const [notice, setNotice] = useState(null);
      const [view, setView] = useState('projects');
      const [selected, setSelected] = useState(null);
      const [projects, setProjects] = useState(() => boot.snapshot ? boot.snapshot.projects : []);
      const [projectMeta, setProjectMeta] = useState(() => boot.snapshot ? boot.snapshot.meta : { total: 0, myUnfinishedCount: 0 });
      const [projectsPhase, setProjectsPhase] = useState(() => boot.snapshot ? 'ready' : 'idle');
      const [projectsError, setProjectsError] = useState('');
      const [projectsTick, setProjectsTick] = useState(0);
      const [newProjectOpen, setNewProjectOpen] = useState(false);
      const alive = useRef(true);

      useEffect(() => {
        alive.current = true;
        return () => { alive.current = false; };
      }, []);

      const notify = useCallback((kind, text) => {
        if (alive.current) setNotice({ kind, text, id: Date.now() + Math.random() });
      }, []);

      useEffect(() => {
        if (!notice || notice.kind === 'error') return undefined;
        const timer = setTimeout(() => { if (alive.current) setNotice(null); }, 5200);
        return () => clearTimeout(timer);
      }, [notice]);

      const checkAuth = useCallback(async force => {
        const hard = force === true;
        if (hard) {
          // Explicit refresh or retry: drop the cache so auth and every view reload from the server.
          invalidateReadCache();
          clearStatusCache();
        }
        if (hard || !statusIsFresh()) setChecking(true);
        setLoadError('');
        try {
          const info = await getStatus(hard);
          if (!alive.current) return;
          setAuth(info);
          if (info && info.authenticated) {
            const key = identityKeyOf(info);
            if (lastAuthenticatedKey !== null && lastAuthenticatedKey !== key) {
              // Never keep showing the previous account's cached projects after a switch.
              invalidateReadCache();
              setProjects([]);
              setSelected(null);
              setView('projects');
              setNewProjectOpen(false);
            }
            lastAuthenticatedKey = key;
            setProjectsTick(value => value + 1);
          } else {
            lastAuthenticatedKey = null;
            invalidateReadCache();
            setProjects([]);
            setSelected(null);
            setNewProjectOpen(false);
          }
        } catch (err) {
          if (!alive.current) return;
          setLoadError(errorMessage(err));
        } finally {
          if (alive.current) setChecking(false);
        }
      }, []);

      useEffect(() => { checkAuth(false); }, [checkAuth]);

      const authenticated = Boolean(auth && auth.authenticated);
      useEffect(() => {
        if (!authenticated) return undefined;
        let dead = false;
        setProjectsPhase('loading');
        setProjectsError('');
        (async () => {
          try {
            const all = [];
            let total = 0;
            let myUnfinishedCount = 0;
            for (let page = 1; page <= 200; page += 1) {
              const result = await read('project/list', { pageSize: 200, page });
              if (dead) return;
              const items = Array.isArray(result && result.items) ? result.items : [];
              all.push(...items);
              total = Number(result && result.total) || all.length;
              myUnfinishedCount = Number(result && result.myUnfinishedCount) || 0;
              if (items.length === 0 || all.length >= total) break;
            }
            if (dead) return;
            setProjects(all);
            setProjectMeta({ total, myUnfinishedCount });
            setProjectsPhase('ready');
          } catch (err) {
            if (dead) return;
            setProjectsPhase('error');
            setProjectsError(errorMessage(err));
          }
        })();
        return () => { dead = true; };
      }, [authenticated, projectsTick]);

      const openProject = useCallback((item, initialTaskId) => {
        setNotice(null);
        setSelected({ id: item.id, name: item.name, initialTaskId: initialTaskId || null });
      }, []);

      const headerRefresh = () => { checkAuth(true); };

      if (!authenticated) {
        return h('div', { className: 'dsh-gp-app' },
          h('style', null, CSS),
          h('header', { className: 'dsh-gp-masthead' },
            h('span', { className: 'dsh-gp-logo' }, h(IconProject, { size: 17 })),
            h('div', { className: 'dsh-gp-brand' },
              h('div', { className: 'dsh-gp-brand-title' }, t('app.title')),
              h('div', { className: 'dsh-gp-brand-sub' }, t('auth.title'))
            ),
            auth ? h('button', { type: 'button', className: 'dsh-gp-iconbtn', title: t('common.refresh'), 'aria-label': t('common.refresh'), disabled: checking, onClick: () => checkAuth(true) },
              h('span', { className: checking ? 'dsh-gp-spin' : '', style: { display: 'inline-flex' } }, h(IconRefresh, { size: 16 }))) : null
          ),
          h(AuthView, { t, auth, checking, error: loadError, onRetry: () => checkAuth(true) })
        );
      }

      return h('div', { className: 'dsh-gp-app' },
        h('style', null, CSS),
        h('header', { className: 'dsh-gp-masthead' },
          h('span', { className: 'dsh-gp-logo' }, h(IconProject, { size: 17 })),
          h('div', { className: 'dsh-gp-brand' },
            h('div', { className: 'dsh-gp-brand-title' }, t('app.title')),
            h('div', { className: 'dsh-gp-brand-sub', title: auth.identity ? [auth.identity.username, auth.identity.tenantName].filter(Boolean).join(' · ') : '' },
              [auth.identity && auth.identity.username, auth.identity && auth.identity.tenantName].filter(Boolean).join(' · ') || t('app.subtitle'))
          ),
          h('button', { type: 'button', className: 'dsh-gp-iconbtn', title: t('common.refresh'), 'aria-label': t('common.refresh'), disabled: checking, onClick: headerRefresh },
            h('span', { className: checking ? 'dsh-gp-spin' : '', style: { display: 'inline-flex' } }, h(IconRefresh, { size: 16 }))
          )
        ),
        h('nav', { className: 'dsh-gp-mainnav', 'aria-label': t('app.title') },
          h('button', { type: 'button', className: 'dsh-gp-navbutton', 'aria-current': !selected && view === 'projects' ? 'page' : undefined, onClick: () => { setSelected(null); setView('projects'); } }, h(IconProject, { size: 14 }), t('nav.projects')),
          h('button', { type: 'button', className: 'dsh-gp-navbutton', 'aria-current': !selected && view === 'mine' ? 'page' : undefined, onClick: () => { setSelected(null); setView('mine'); } }, h(IconCheck, { size: 14 }), t('nav.mine'))
        ),
        h('div', { className: 'dsh-gp-scroll' },
          loadError ? h(ErrorBanner, { message: loadError, onRetry: () => checkAuth(true), retryLabel: t('common.retry') }) : null,
          selected
            ? h(ProjectWorkspace, { key: selected.id, t, auth, projectId: selected.id, initialTaskId: selected.initialTaskId, refreshTick: projectsTick, notify, read, write, onBack: () => { setSelected(null); setProjectsTick(value => value + 1); } })
            : view === 'mine'
              ? h(MyTasksView, { t, auth, notify, read, write, refreshTick: projectsTick, onOpenProject: openProject })
              : h(ProjectList, { t, projects, meta: projectMeta, phase: projectsPhase, error: projectsError, onOpen: item => openProject(item), onRetry: () => setProjectsTick(value => value + 1), onNew: () => setNewProjectOpen(true) })
        ),
        newProjectOpen ? h(NewProjectDialog, {
          t,
          notify,
          onClose: () => setNewProjectOpen(false),
          onSaved: project => {
            setNewProjectOpen(false);
            setView('projects');
            setProjectsTick(value => value + 1);
            if (project && project.id) setSelected({ id: project.id, name: project.name || '', initialTaskId: null });
          },
        }) : null,
        notice ? h('div', { className: 'dsh-gp-toast', 'data-kind': notice.kind || 'info', role: notice.kind === 'error' ? 'alert' : 'status' },
          h('span', { className: 'dsh-gp-toast-icon' },
            notice.kind === 'error' ? h(IconAlert, { size: 15 }) : notice.kind === 'success' ? h(IconCheck, { size: 15 }) : h(IconInfo, { size: 15 })),
          h('div', { className: 'dsh-gp-toast-text' }, notice.text),
          h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', 'aria-label': t('common.close'), onClick: () => setNotice(null) }, h(IconClose, { size: 14 }))
        ) : null
      );
    }

    const BOARD_ACTIONS = {
      todo: [['doing', 'move.start']],
      doing: [['done', 'move.complete'], ['todo', 'move.back']],
      done: [['todo', 'move.reopen']],
    };

    function TasksPanel({ t, auth, tasks, onOpen, onNew, onMove, movingId }) {
      const [view, setView] = useState('list');
      const [collapsed, setCollapsed] = useState(() => new Set());
      const indexed = useMemo(() => indexTasks(tasks), [tasks]);
      const taskMap = useMemo(() => new Map(tasks.map(task => [task.id, task])), [tasks]);
      const rows = useMemo(() => {
        const result = [];
        const walk = (key, depth) => {
          for (const task of indexed.children.get(key) || []) {
            result.push({ task, depth });
            if (!collapsed.has(task.id)) walk(task.id, depth + 1);
          }
        };
        walk(ROOT_KEY, 0);
        return result;
      }, [indexed, collapsed]);
      const toggle = id => {
        setCollapsed(previous => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id); else next.add(id);
          return next;
        });
      };
      if (tasks.length === 0) {
        return h(EmptyState, {
          title: t('task.emptyTitle'),
          desc: t('task.emptyDesc'),
          action: h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary', onClick: () => onNew('') }, h(IconPlus, { size: 15 }), t('task.new')),
        });
      }
      return h(Fragment, null,
        h('div', { className: 'dsh-gp-toolbar dsh-gp-toolbar-spread' },
          h('div', { className: 'dsh-gp-segment', role: 'group', 'aria-label': t('task.hierarchy') },
            h('button', { type: 'button', 'aria-pressed': String(view === 'list'), onClick: () => setView('list') }, h(IconList, { size: 14 }), t('task.list')),
            h('button', { type: 'button', 'aria-pressed': String(view === 'board'), onClick: () => setView('board') }, h(IconColumns, { size: 14 }), t('task.board'))
          ),
          h('div', { className: 'dsh-gp-toolbar-right' },
            h('span', { className: 'dsh-gp-section-hint' }, fill(t('project.tasksCount'), { count: tasks.length })),
            h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-primary dsh-gp-btn-sm', onClick: () => onNew('') }, h(IconPlus, { size: 14 }), t('task.new'))
          )
        ),
        view === 'list'
          ? h('div', { className: 'dsh-gp-tree', role: 'list', 'aria-label': t('task.hierarchy') },
              rows.map(({ task, depth }) => {
                const children = indexed.children.get(task.id) || [];
                const hasChildren = children.length > 0;
                const isCollapsed = collapsed.has(task.id);
                const status = statusOf(task);
                const overdue = isOverdue(task);
                return h('div', { key: task.id, className: cx('dsh-gp-task-row', !task.parentId && 'dsh-gp-task-stage'), role: 'listitem', style: { paddingLeft: (3 + Math.min(depth, 7) * 12) + 'px' } },
                  hasChildren
                    ? h('button', { type: 'button', className: 'dsh-gp-tree-toggle', title: isCollapsed ? t('task.expand') : t('task.collapse'), 'aria-label': (isCollapsed ? t('task.expand') : t('task.collapse')) + '：' + task.title, 'aria-expanded': String(!isCollapsed), onClick: () => toggle(task.id) }, isCollapsed ? h(IconChevronRight, { size: 13 }) : h(IconChevronDown, { size: 13 }))
                    : h('span', { className: 'dsh-gp-tree-leaf' }, '·'),
                  h('button', { type: 'button', className: 'dsh-gp-task-main', title: task.title, onClick: () => onOpen(task.id) },
                    h('span', { className: 'dsh-gp-task-node' }, '#' + task.nodeNo),
                    h('span', { className: 'dsh-gp-task-title' }, task.title)
                  ),
                  h('div', { className: 'dsh-gp-task-meta' },
                    task.priority === 'high' ? h('span', { className: 'dsh-gp-chip dsh-gp-chip-high', style: { padding: '0 4px', lineHeight: '16px' }, title: t('priority.high') }, '!') : null,
                    task.due ? h('span', { className: cx('dsh-gp-due', overdue && 'dsh-gp-due-overdue'), title: t('task.due') + ' ' + task.due + (overdue ? ' · ' + t('task.overdue') : '') }, task.due.slice(5)) : null,
                    h(StatusSwitcher, { t, task, status, onMove, busy: movingId === task.id })
                  ),
                  h('button', { type: 'button', className: 'dsh-gp-row-add', title: t('task.addSubtask'), 'aria-label': t('task.addSubtask') + '：' + task.title, onClick: event => { event.stopPropagation(); onNew(task.id); } }, h(IconPlus, { size: 14 }))
                );
              })
            )
          : h('div', { className: 'dsh-gp-board', 'aria-label': t('task.board') },
              STATUSES.map(status => {
                const column = tasks.filter(task => statusOf(task) === status);
                return h('div', { key: status, className: 'dsh-gp-column' },
                  h('div', { className: 'dsh-gp-column-head' },
                    h('span', null, t('status.' + status)),
                    h('span', { className: 'dsh-gp-count' }, column.length)
                  ),
                  column.length === 0
                    ? h('div', { className: 'dsh-gp-column-empty' }, '—')
                    : column.map(task => {
                        const parent = task.parentId ? taskMap.get(task.parentId) : null;
                        const overdue = isOverdue(task);
                        return h('div', { key: task.id, className: 'dsh-gp-kanban-card' },
                          h('button', { type: 'button', className: 'dsh-gp-kanban-title', title: t('task.detail'), onClick: () => onOpen(task.id) }, '#' + task.nodeNo + ' ' + task.title),
                          h('div', { className: 'dsh-gp-kanban-meta' },
                            task.priority === 'high' ? h('span', { className: 'dsh-gp-chip dsh-gp-chip-high' }, t('priority.high')) : null,
                            task.due ? h('span', { className: cx('dsh-gp-due', overdue && 'dsh-gp-due-overdue') }, t('task.due') + ' ' + task.due.slice(5)) : null,
                            task.ownerId ? h('span', null, actorLabel(task.ownerId, auth, t)) : null,
                            parent ? h('span', { title: parent.title, style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' } }, '↳ ' + parent.title) : null
                          ),
                          h('div', { className: 'dsh-gp-kanban-actions' },
                            (BOARD_ACTIONS[status] || []).map(([target, labelKey]) => h('button', {
                              key: target, type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', disabled: movingId === task.id, onClick: () => onMove(task, target),
                            }, movingId === task.id ? h(Spinner, { small: true }) : null, t(labelKey)))
                          )
                        );
                      })
                );
              })
            )
      );
    }

    function TaskDetailSheet({ t, auth, projectId, taskId, liveTask, tasks, revision, movingId, movingStatus, covered, refreshTick, onClose, onEdit, onMove }) {
      const [boot] = useState(() => {
        const cached = peekRead('task/get', { projectId, taskId });
        return cached && cached.task && cached.task.id === taskId ? cached : null;
      });
      const [info, setInfo] = useState(boot);
      const [loading, setLoading] = useState(!boot);
      const [error, setError] = useState(null);
      const sheetRef = useRef(null);
      useEscape(!covered, onClose);
      useFocusScope(sheetRef, !covered);
      useEffect(() => {
        let dead = false;
        setLoading(true);
        setError('');
        read('task/get', { projectId, taskId }).then(result => {
          if (dead) return;
          setInfo(result);
          setLoading(false);
        }).catch(err => {
          if (dead) return;
          setError(errorMessage(err));
          setLoading(false);
        });
        return () => { dead = true; };
      }, [projectId, taskId, revision, read]);
      const fetched = info && info.task && info.task.id === taskId ? info : null;
      const task = fetched ? fetched.task : liveTask;
      const busy = movingId === taskId;
      const ancestors = fetched && Array.isArray(fetched.ancestors) ? fetched.ancestors.slice().reverse() : [];
      const progress = fetched && fetched.directProgress ? fetched.directProgress : { done: 0, total: 0 };
      return h('div', { ref: sheetRef, tabIndex: -1, className: 'dsh-gp-layer', role: 'dialog', 'aria-modal': covered ? 'false' : 'true', 'aria-hidden': covered ? 'true' : undefined, inert: covered || undefined, 'aria-label': t('task.detail') },
        h('div', { className: 'dsh-gp-sheet-head' },
          h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', title: t('common.back'), 'aria-label': t('common.back'), 'data-autofocus': 'true', onClick: onClose }, h(IconArrowLeft, { size: 16 })),
          h('div', { className: 'dsh-gp-sheet-title' }, t('task.detail')),
          task ? h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', onClick: () => onEdit(task) }, t('task.editAction')) : null,
          h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', title: t('common.close'), 'aria-label': t('common.close'), onClick: onClose }, h(IconClose, { size: 15 }))
        ),
        h('div', { className: 'dsh-gp-sheet-body' },
          error ? h(ErrorBanner, { message: error }) : null,
          loading && !task ? h(LoadingState, { label: t('common.loading') }) : null,
          !loading && !task && !error ? h(EmptyState, { title: t('task.notFound'), desc: null }) : null,
          task ? h(Fragment, null,
            h('div', { className: 'dsh-gp-task-heading' },
              h('span', { className: 'dsh-gp-hash' }, '#' + task.nodeNo),
              h('h3', null, task.title)
            ),
            ancestors.length > 0 ? h('div', { className: 'dsh-gp-path', 'aria-label': t('task.ancestors') },
              ancestors.map((node, index) => h(Fragment, { key: node.id },
                index > 0 ? h(IconChevronRight, { size: 12 }) : null,
                h('span', null, node.title)
              )),
              h(IconChevronRight, { size: 12 }),
              h('span', { style: { color: 'var(--dsw-alias-label-primary)' } }, task.title)
            ) : null,
            h('div', { className: 'dsh-gp-detail-move' },
              h('div', { className: 'dsh-gp-segment', role: 'group', 'aria-label': t('task.status') },
                STATUSES.map(value => h('button', {
                  key: value, type: 'button', disabled: busy || statusOf(task) === value, 'aria-pressed': String(statusOf(task) === value), onClick: () => onMove(task, value),
                }, busy && movingStatus === value ? h(Spinner, { small: true }) : null, t('status.' + value)))
              )
            ),
            h('div', { className: 'dsh-gp-detail-grid' },
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.priority')), h('div', { className: 'dsh-gp-cell-value' }, t('priority.' + (PRIORITIES.includes(task.priority) ? task.priority : 'normal')))),
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.owner')), h('div', { className: 'dsh-gp-cell-value' }, task.ownerId ? actorLabel(task.ownerId, auth, t) : t('task.unassigned'))),
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.start')), h('div', { className: 'dsh-gp-cell-value' }, task.start || '—')),
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.due')), h('div', { className: cx('dsh-gp-cell-value', isOverdue(task) && 'dsh-gp-due-overdue') }, task.due || '—', isOverdue(task) ? ' · ' + t('task.overdue') : '')),
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.directProgress')), h('div', { className: 'dsh-gp-cell-value' }, (Number(progress.done) || 0) + ' / ' + (Number(progress.total) || 0))),
              h('div', { className: 'dsh-gp-cell' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.updated')), h('div', { className: 'dsh-gp-cell-value' }, formatTime(t, task.updatedAt))),
              h('div', { className: 'dsh-gp-cell dsh-gp-cell-wide' }, h('div', { className: 'dsh-gp-cell-label' }, t('task.criterion')), h('div', { className: 'dsh-gp-cell-value' }, task.criterion || t('task.noCriterion')))
            ),
            h('div', { className: 'dsh-gp-section' },
              h(CommentsPanel, { t, auth, projectId, taskId, read, write, notify, refreshTick })
            ),
            h('div', { className: 'dsh-gp-section' },
              h(AttachmentsPanel, { t, auth, projectId, taskId, read, write, notify, title: t('file.taskTitle'), refreshTick })
            )
          ) : null
        )
      );
    }

    function TaskFormDialog({ t, auth, mode, projectId, projectDetail, tasks, task, initialParentId, overSheet, onClose, onSaved, notify }) {
      const editing = mode === 'edit' && Boolean(task);
      const [title, setTitle] = useState(editing ? task.title : '');
      const [parentId, setParentId] = useState(editing ? (task.parentId || '') : (initialParentId || ''));
      const [ownerId, setOwnerId] = useState(editing ? (task.ownerId || '') : (auth && auth.identity ? auth.identity.userId || '' : ''));
      const [status, setStatus] = useState(editing ? statusOf(task) : 'todo');
      const [priority, setPriority] = useState(editing && PRIORITIES.includes(task.priority) ? task.priority : 'normal');
      const [start, setStart] = useState(editing && task.start ? task.start : '');
      const [due, setDue] = useState(editing && task.due ? task.due : '');
      const [criterion, setCriterion] = useState(editing && task.criterion ? task.criterion : '');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const dialogRef = useRef(null);
      useEscape(!busy, onClose);
      useFocusScope(dialogRef, true);
      const indexed = useMemo(() => indexTasks(tasks), [tasks]);
      const excluded = useMemo(() => editing ? descendantIds(tasks, task.id) : new Set(), [editing, tasks, task]);
      const editorId = auth && auth.identity ? auth.identity.userId : '';
      const parentOptions = indexed.ordered.filter(entry => !excluded.has(entry.task.id) && (entry.task.ownerId === editorId || (editing && entry.task.id === task.parentId)));
      const members = [];
      if (projectDetail && projectDetail.ownerId) members.push({ userId: projectDetail.ownerId, role: 'owner' });
      for (const member of projectDetail && Array.isArray(projectDetail.members) ? projectDetail.members : []) {
        if (!members.some(item => item.userId === member.userId)) members.push({ ...member, role: 'editor' });
      }
      if (editing && task.ownerId && !members.some(member => member.userId === task.ownerId)) members.push({ userId: task.ownerId, role: 'editor' });
      const submit = async event => {
        event.preventDefault();
        const cleanTitle = title.trim();
        if (!cleanTitle) { setError(t('form.nameRequired')); return; }
        if (start && due && start > due) { setError(t('form.dateOrder')); return; }
        setBusy(true);
        setError('');
        try {
          let body;
          if (editing) {
            body = {
              projectId, taskId: task.id, title: cleanTitle, parentId: parentId || null, ownerId: ownerId || null,
              status, priority, start: start || null, due: due || null, criterion: criterion.trim() || null,
            };
          } else {
            body = { projectId, title: cleanTitle, status, priority };
            if (parentId) body.parentId = parentId;
            if (ownerId) body.ownerId = ownerId;
            if (start) body.start = start;
            if (due) body.due = due;
            if (criterion.trim()) body.criterion = criterion.trim();
          }
          const result = await write(editing ? 'task/update' : 'task/create', body);
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          onSaved(result.data);
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      };
      return h('div', { className: 'dsh-gp-modal-backdrop', 'data-over-sheet': String(Boolean(overSheet)) },
        h('form', { ref: dialogRef, tabIndex: -1, className: 'dsh-gp-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': editing ? t('form.editTitle') : t('form.createTitle'), onSubmit: submit },
          h('div', { className: 'dsh-gp-dialog-head' },
            h('div', { className: 'dsh-gp-dialog-title' }, editing ? t('form.editTitle') : t('form.createTitle')),
            h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', 'aria-label': t('common.close'), disabled: busy, onClick: onClose }, h(IconClose, { size: 15 }))
          ),
          h('div', { className: 'dsh-gp-dialog-body' },
            error ? h(ErrorBanner, { message: error }) : null,
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('form.name')),
              h('input', { className: 'dsh-gp-input', value: title, maxLength: 72, required: true, 'data-autofocus': 'true', placeholder: t('form.namePlaceholder'), onChange: event => setTitle(event.target.value) })
            ),
            h('div', { className: 'dsh-gp-form-grid' },
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.parent')),
                h('select', { className: 'dsh-gp-select', value: parentId, onChange: event => setParentId(event.target.value) },
                  h('option', { value: '' }, t('task.rootParent')),
                  parentOptions.map(({ task: item, depth }) => h('option', { key: item.id, value: item.id }, '\u00a0\u00a0'.repeat(depth) + '#' + item.nodeNo + ' ' + item.title))
                )
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.owner')),
                h('select', { className: 'dsh-gp-select', value: ownerId, onChange: event => setOwnerId(event.target.value) },
                  h('option', { value: '' }, t('form.selectOwner')),
                  members.map(member => h('option', { key: member.userId, value: member.userId }, actorLabel(member.userId, auth, t) + ' · ' + t('role.' + (member.role === 'owner' ? 'owner' : 'editor'))))
                )
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.status')),
                h('select', { className: 'dsh-gp-select', value: status, onChange: event => setStatus(event.target.value) },
                  STATUSES.map(value => h('option', { key: value, value }, t('status.' + value)))
                )
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.priority')),
                h('select', { className: 'dsh-gp-select', value: priority, onChange: event => setPriority(event.target.value) },
                  PRIORITIES.map(value => h('option', { key: value, value }, t('priority.' + value)))
                )
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.start')),
                h('input', { type: 'date', className: 'dsh-gp-input', value: start, onChange: event => setStart(event.target.value) })
              ),
              h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.due')),
                h('input', { type: 'date', className: 'dsh-gp-input', value: due, onChange: event => setDue(event.target.value) })
              )
            ),
            h('label', { className: 'dsh-gp-field' }, h('span', null, t('task.criterion'), h('span', { className: 'dsh-gp-optional' }, '· ' + t('common.optional'))),
              h('textarea', { className: 'dsh-gp-textarea', value: criterion, placeholder: t('form.criterionPlaceholder'), onChange: event => setCriterion(event.target.value) })
            )
          ),
          h('div', { className: 'dsh-gp-dialog-foot' },
            h('div', { className: 'dsh-gp-dialog-note' }, t('form.nativeHint')),
            h('button', { type: 'button', className: 'dsh-gp-btn', disabled: busy, onClick: onClose }, t('common.cancel')),
            h('button', { type: 'submit', className: 'dsh-gp-btn dsh-gp-btn-primary', disabled: busy },
              busy ? h(Spinner, { small: true }) : null,
              busy ? t('form.submitting') : editing ? t('form.editSubmit') : t('form.createSubmit')
            )
          )
        )
      );
    }

    function ProjectWorkspace({ t, auth, projectId, initialTaskId, refreshTick, notify, read, write, onBack }) {
      // Reopening a project paints its cached detail and task tree at once; the
      // effect below then refreshes from the server when that snapshot is stale.
      const [boot] = useState(() => peekWorkspaceSnapshot(projectId));
      const [detail, setDetail] = useState(boot ? boot.detail : null);
      const [tasks, setTasks] = useState(boot ? boot.tasks : []);
      const [phase, setPhase] = useState(boot ? 'ready' : 'loading');
      const [error, setError] = useState('');
      const [revision, setRevision] = useState(0);
      const [subtab, setSubtab] = useState('tasks');
      const [selectedTaskId, setSelectedTaskId] = useState(initialTaskId || null);
      const [form, setForm] = useState(null);
      const [movingId, setMovingId] = useState(null);
      const [movingStatus, setMovingStatus] = useState(null);
      const alive = useRef(true);
      const requestSeq = useRef(0);

      useEffect(() => {
        alive.current = true;
        return () => { alive.current = false; requestSeq.current += 1; };
      }, []);

      const load = useCallback(async initial => {
        const seq = ++requestSeq.current;
        if (initial) setPhase('loading');
        try {
          const project = await read('project/get', { projectId });
          if (!alive.current || seq !== requestSeq.current) return;
          const all = [];
          let page = 1;
          for (; page <= 100; page += 1) {
            const result = await read('task/query', { projectId, page, pageSize: 500 });
            if (!alive.current || seq !== requestSeq.current) return;
            const items = Array.isArray(result && result.items) ? result.items : [];
            all.push(...items);
            const total = Number(result && result.total) || 0;
            if (items.length === 0 || all.length >= total) break;
          }
          if (!alive.current || seq !== requestSeq.current) return;
          setDetail(project);
          setTasks(all);
          setError('');
          setPhase('ready');
          setRevision(value => value + 1);
        } catch (err) {
          if (!alive.current || seq !== requestSeq.current) return;
          setError(errorMessage(err));
          setPhase(previous => previous === 'loading' ? 'error' : previous);
        }
      }, [projectId, read, refreshTick]);

      useEffect(() => { load(true); }, [load]);

      const moveTask = useCallback(async (task, targetStatus) => {
        if (!task || movingId) return;
        setMovingId(task.id);
        setMovingStatus(targetStatus);
        try {
          const result = await write('task/move', { projectId, taskId: task.id, status: targetStatus, sortBy: 'manual', beforeId: null });
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          notify('success', fill(t('task.movedToast'), { status: t('status.' + targetStatus) }));
          await load(false);
        } catch (err) {
          notify('error', errorMessage(err));
        } finally {
          if (alive.current) { setMovingId(null); setMovingStatus(null); }
        }
      }, [projectId, movingId, write, notify, t, load]);

      const onTaskSaved = async saved => {
        const creating = Boolean(form && form.mode === 'create');
        setForm(null);
        notify('success', t(creating ? 'task.createdToast' : 'task.updatedToast'));
        await load(false);
        if (alive.current && creating && saved && saved.id) setSelectedTaskId(saved.id);
      };

      const head = h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-ghost dsh-gp-back', onClick: onBack }, h(IconArrowLeft, { size: 15 }), t('project.back'));

      if (!detail && phase === 'loading') {
        return h('div', { className: 'dsh-gp-workspace' }, head, h(LoadingState, { label: t('project.loading') }));
      }
      if (!detail && phase === 'error') {
        return h('div', { className: 'dsh-gp-workspace' }, head, h(ErrorBanner, { message: error, onRetry: () => load(true), retryLabel: t('common.retry') }));
      }
      if (!detail) return h('div', { className: 'dsh-gp-workspace' }, head);

      const selfId = auth && auth.identity ? auth.identity.userId : '';
      const myTasks = selfId ? tasks.filter(task => task.ownerId === selfId) : [];
      const myOpen = myTasks.filter(task => task.status !== 'done').length;
      const participants = Array.isArray(detail.members) ? detail.members : [];
      const members = [];
      if (detail.ownerId) members.push({ userId: detail.ownerId, role: 'owner' });
      for (const participant of participants) {
        if (!members.some(member => member.userId === participant.userId)) members.push({ ...participant, role: 'editor' });
      }
      const selectedLive = selectedTaskId ? tasks.find(task => task.id === selectedTaskId) : null;
      return h('div', { className: 'dsh-gp-workspace' },
        head,
        error ? h(ErrorBanner, { message: error, onRetry: () => load(false), retryLabel: t('common.retry') }) : null,
        h('div', { className: 'dsh-gp-workspace-head' },
          h('div', { className: 'dsh-gp-project-heading' },
            h('div', { style: { minWidth: 0 } },
              h('h2', null, detail.name),
              h('div', { className: 'dsh-gp-project-meta' }, (detail.projectKey || '') + ' · ' + t('role.' + (detail.role === 'owner' ? 'owner' : 'editor')))
            ),
            h(StatusChip, { value: PROJECT_STATUSES.includes(detail.status) ? detail.status : 'planned', label: t('status.' + (PROJECT_STATUSES.includes(detail.status) ? detail.status : 'planned')) })
          ),
          detail.summary ? h('p', { className: 'dsh-gp-project-summary-text' }, detail.summary) : null,
          h('div', { className: 'dsh-gp-overview-stats' },
            h(Progress, { progress: detail.progress, title: t('project.progress') }),
            h('span', null, t('project.myUnfinished') + ' ' + myOpen),
            detail.due ? h('span', null, t('project.due') + ' ' + detail.due) : null,
            h('span', null, fill(t('project.membersCount'), { count: members.length }))
          ),
          h('details', { className: 'dsh-gp-details' },
            h('summary', null, t('project.info')),
            h('div', { className: 'dsh-gp-details-body' },
              h('dl', { className: 'dsh-gp-kv' },
                h('dt', null, t('project.description')),
                h('dd', { style: { whiteSpace: 'pre-wrap' } }, detail.description || t('project.noDescription')),
                h('dt', null, t('project.owner')),
                h('dd', { title: detail.ownerId || '' }, detail.ownerId ? actorLabel(detail.ownerId, auth, t) : '—'),
                h('dt', null, t('project.members')),
                h('dd', null, h('div', { className: 'dsh-gp-member-list' },
                  members.map(member => h('span', { key: member.userId, className: 'dsh-gp-member', title: member.userId },
                    h('b', null, actorLabel(member.userId, auth, t)),
                    h('span', null, '· ' + t('role.' + (member.role === 'owner' ? 'owner' : 'editor')))
                  ))
                )),
                h('dt', null, t('project.start')),
                h('dd', null, detail.start || '—'),
                h('dt', null, t('project.due')),
                h('dd', null, detail.due || '—')
              )
            )
          ),
          h('div', { className: 'dsh-gp-subnav', role: 'tablist' },
            [['tasks', IconList, 'project.tasks'], ['comments', IconMessage, 'project.comments'], ['files', IconFile, 'project.files']].map(([key, Icon, labelKey]) => h('button', {
              key, type: 'button', role: 'tab', 'aria-selected': String(subtab === key), onClick: () => setSubtab(key),
            }, h(Icon, { size: 14 }), t(labelKey)))
          )
        ),
        subtab === 'tasks'
          ? h(TasksPanel, { t, auth, tasks: myTasks, onOpen: setSelectedTaskId, onNew: parentId => setForm({ mode: 'create', parentId }), onMove: moveTask, movingId })
          : subtab === 'comments'
            ? h(CommentsPanel, { t, auth, projectId, read, write, notify, refreshTick })
            : h(AttachmentsPanel, { t, auth, projectId, read, write, notify, title: t('file.projectTitle'), refreshTick }),
        selectedTaskId && detail ? h(TaskDetailSheet, {
          t, auth, projectId, taskId: selectedTaskId, liveTask: selectedLive, tasks, revision, movingId, movingStatus, refreshTick,
          covered: Boolean(form), onClose: () => setSelectedTaskId(null), onEdit: task => setForm({ mode: 'edit', task }), onMove: moveTask,
        }) : null,
        form && detail ? h(TaskFormDialog, {
          key: (form.mode || 'create') + ':' + (form.task ? form.task.id : form.parentId || 'root'),
          t, auth, mode: form.mode, projectId, projectDetail: detail, tasks, task: form.task || null, initialParentId: form.parentId || '',
          overSheet: Boolean(selectedTaskId), onClose: () => setForm(null), onSaved: onTaskSaved, notify,
        }) : null
      );
    }

    function AttachmentPreview({ t, preview, onClose }) {
      const boxRef = useRef(null);
      useEffect(() => {
        if (!preview || !boxRef.current || typeof boxRef.current.scrollIntoView !== 'function') return;
        boxRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, [preview]);
      if (!preview) return null;
      const warnings = Array.isArray(preview.warnings) ? preview.warnings.filter(Boolean) : [];
      return h('div', { ref: boxRef, className: 'dsh-gp-preview', tabIndex: -1, 'aria-label': t('file.preview') },
        h('div', { className: 'dsh-gp-preview-head' },
          h(IconFile, { size: 14 }),
          h('div', { className: 'dsh-gp-preview-title', title: preview.fileName || '' }, t('file.preview') + (preview.fileName ? ' · ' + preview.fileName : '')),
          h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm dsh-gp-btn-ghost', onClick: onClose }, t('file.closePreview'))
        ),
        warnings.length > 0 ? h('div', { className: 'dsh-gp-preview-warning' }, t('file.warning') + warnings.join('; ')) : null,
        h('pre', null, preview.content || '')
      );
    }

    function CommentsPanel({ t, auth, projectId, taskId, read, write, notify, refreshTick = 0 }) {
      const [boot] = useState(() => peekCommentsSnapshot(projectId, taskId));
      const [items, setItems] = useState(boot ? boot.items : []);
      const [phase, setPhase] = useState(boot ? 'ready' : 'loading');
      const [error, setError] = useState('');
      const [total, setTotal] = useState(boot ? boot.total : 0);
      const [hasMoreBefore, setHasMoreBefore] = useState(boot ? boot.hasMoreBefore : false);
      const [moreBusy, setMoreBusy] = useState(false);
      const [body, setBody] = useState('');
      const [replyTo, setReplyTo] = useState(null);
      const [busy, setBusy] = useState(false);
      const [sendError, setSendError] = useState('');
      const [preview, setPreview] = useState(null);
      const [previewingKey, setPreviewingKey] = useState(null);
      const alive = useRef(true);
      const requestSeq = useRef(0);

      const scope = useCallback(() => {
        const params = { projectId };
        if (taskId) params.taskId = taskId;
        return params;
      }, [projectId, taskId]);

      const loadLatest = useCallback(async initial => {
        const seq = ++requestSeq.current;
        if (initial) setPhase('loading');
        setError('');
        try {
          const result = await read('comment/list', { ...scope(), pageSize: 50 });
          if (!alive.current || seq !== requestSeq.current) return;
          setItems(Array.isArray(result && result.items) ? result.items : []);
          setTotal(Number(result && result.total) || 0);
          setHasMoreBefore(Boolean(result && result.hasMoreBefore));
          setPhase('ready');
        } catch (err) {
          if (!alive.current || seq !== requestSeq.current) return;
          setError(errorMessage(err));
          setPhase(previous => previous === 'loading' ? 'error' : previous);
        }
      }, [read, scope]);

      useEffect(() => {
        alive.current = true;
        loadLatest(true);
        return () => { alive.current = false; requestSeq.current += 1; };
      }, [loadLatest, refreshTick]);

      const loadEarlier = async () => {
        const first = items[0];
        if (!first || moreBusy) return;
        const seq = requestSeq.current;
        setMoreBusy(true);
        setError('');
        try {
          const result = await read('comment/list', { ...scope(), beforeCommentId: first.id, pageSize: 50 });
          if (!alive.current || seq !== requestSeq.current) return;
          const older = Array.isArray(result && result.items) ? result.items : [];
          setItems(previous => {
            const seen = new Set(previous.map(item => item.id));
            return [...older.filter(item => !seen.has(item.id)), ...previous];
          });
          setTotal(Number(result && result.total) || total);
          setHasMoreBefore(Boolean(result && result.hasMoreBefore));
        } catch (err) {
          if (alive.current && seq === requestSeq.current) setError(errorMessage(err));
        } finally {
          if (alive.current) setMoreBusy(false);
        }
      };

      const send = async event => {
        event.preventDefault();
        const text = body.trim();
        if (!text) { setSendError(t('comment.emptyText')); return; }
        setBusy(true);
        setSendError('');
        try {
          const params = { ...scope(), body: text };
          if (replyTo) params.replyToId = replyTo.id;
          const result = await write('comment/create', params);
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          setBody('');
          setReplyTo(null);
          notify('success', t('comment.sent'));
          await loadLatest(false);
        } catch (err) {
          setSendError(errorMessage(err));
        } finally {
          if (alive.current) setBusy(false);
        }
      };

      const readCommentAttachment = async (comment, attachment) => {
        const key = comment.id + ':' + attachment.fileId;
        if (previewingKey) return;
        setPreviewingKey(key);
        try {
          const result = await read('attachment/read', { projectId, commentId: comment.id, fileId: attachment.fileId });
          if (alive.current) { setPreview(result); notify('success', t('file.readSuccess')); }
        } catch (err) {
          notify('error', errorMessage(err));
        } finally {
          if (alive.current) setPreviewingKey(null);
        }
      };

      return h(Fragment, null,
        h('div', { className: 'dsh-gp-section-head' },
          h('div', { className: 'dsh-gp-section-title' }, h(IconMessage, { size: 14 }), t('comment.title')),
          phase === 'ready' && total > 0 ? h('span', { className: 'dsh-gp-section-hint' }, fill(t('comment.total'), { count: total })) : null
        ),
        error ? h(ErrorBanner, { message: error, onRetry: () => loadLatest(false), retryLabel: t('common.retry') }) : null,
        phase === 'loading' && items.length === 0
          ? h(LoadingState, { label: t('comment.loading') })
          : items.length === 0 && !error
            ? h(EmptyState, { title: t('comment.empty'), desc: null })
            : h('div', { className: 'dsh-gp-comments' },
                hasMoreBefore ? h('div', null, h('button', { type: 'button', className: 'dsh-gp-linkbtn', disabled: moreBusy, onClick: loadEarlier }, moreBusy ? h(Spinner, { small: true }) : null, moreBusy ? t('comment.moreLoading') : t('comment.more'))) : null,
                items.map(comment => {
                  const parent = comment.parentId ? items.find(item => item.id === comment.parentId) : null;
                  const attachments = Array.isArray(comment.attachments) ? comment.attachments : [];
                  return h('div', { key: comment.id, className: 'dsh-gp-comment' },
                    h('div', { className: 'dsh-gp-comment-head' },
                      h('span', { className: 'dsh-gp-comment-author' }, actorLabel(comment.authorId, auth, t)),
                      h('span', { className: 'dsh-gp-comment-time' }, formatTime(t, comment.createdAt))
                    ),
                    comment.parentId ? h('div', { className: 'dsh-gp-comment-reply' }, parent ? t('comment.replyPrefix') + ' · ' + actorLabel(parent.authorId, auth, t) : t('comment.reply')) : null,
                    h('div', { className: 'dsh-gp-comment-body' }, comment.body),
                    attachments.length > 0 ? h('div', { className: 'dsh-gp-comment-links' },
                      h('span', null, t('comment.attachments') + ': '),
                      attachments.map(attachment => h('button', {
                        key: attachment.id || attachment.fileId, type: 'button', className: 'dsh-gp-file-chip', title: t('comment.readAttachment'), disabled: Boolean(previewingKey), onClick: () => readCommentAttachment(comment, attachment),
                      }, previewingKey === comment.id + ':' + attachment.fileId ? h(Spinner, { small: true }) : h(IconFile, { size: 12 }), h('span', null, attachment.fileName || attachment.fileId)))
                    ) : null,
                    h('div', { className: 'dsh-gp-comment-actions' },
                      h('button', { type: 'button', className: 'dsh-gp-linkbtn', onClick: () => setReplyTo(comment) }, h(IconMessage, { size: 13 }), t('comment.reply'))
                    )
                  );
                })
              ),
        h(AttachmentPreview, { t, preview, onClose: () => setPreview(null) }),
        h('form', { className: 'dsh-gp-composer', onSubmit: send },
          sendError ? h(ErrorBanner, { message: sendError }) : null,
          replyTo ? h('div', { className: 'dsh-gp-replybar' },
            h('span', null, fill(t('comment.replyingTo'), { who: actorLabel(replyTo.authorId, auth, t) })),
            h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', title: t('comment.cancelReply'), 'aria-label': t('comment.cancelReply'), disabled: busy, onClick: () => setReplyTo(null) }, h(IconClose, { size: 13 }))
          ) : null,
          h('textarea', { className: 'dsh-gp-textarea', value: body, placeholder: t('comment.placeholder'), 'aria-label': t('comment.placeholder'), disabled: busy, onChange: event => setBody(event.target.value) }),
          h('div', { className: 'dsh-gp-composer-foot' },
            h('span', { className: 'dsh-gp-section-hint' }, t('form.nativeHint')),
            h('button', { type: 'submit', className: 'dsh-gp-btn dsh-gp-btn-primary dsh-gp-btn-sm', disabled: busy },
              busy ? h(Spinner, { small: true }) : h(IconMessage, { size: 13 }),
              busy ? t('comment.sending') : t('comment.send')
            )
          )
        )
      );
    }

    function AttachmentsPanel({ t, auth, projectId, taskId, read, write, notify, title, refreshTick = 0 }) {
      const [boot] = useState(() => peekAttachmentsSnapshot(projectId, taskId));
      const [items, setItems] = useState(boot ? boot.items : []);
      const [phase, setPhase] = useState(boot ? 'ready' : 'loading');
      const [error, setError] = useState('');
      const [uploadBusy, setUploadBusy] = useState(false);
      const [preview, setPreview] = useState(null);
      const [previewingId, setPreviewingId] = useState(null);
      const alive = useRef(true);
      const requestSeq = useRef(0);

      const load = useCallback(async initial => {
        const seq = ++requestSeq.current;
        if (initial) setPhase('loading');
        setError('');
        try {
          const result = await read('attachment/list', taskId ? { projectId, taskId } : { projectId });
          if (!alive.current || seq !== requestSeq.current) return;
          setItems(Array.isArray(result && result.items) ? result.items : []);
          setPhase('ready');
        } catch (err) {
          if (!alive.current || seq !== requestSeq.current) return;
          setError(errorMessage(err));
          setPhase(previous => previous === 'loading' ? 'error' : previous);
        }
      }, [projectId, taskId, read]);

      useEffect(() => {
        alive.current = true;
        load(true);
        return () => { alive.current = false; requestSeq.current += 1; };
      }, [load, refreshTick]);

      const upload = async () => {
        if (uploadBusy) return;
        setUploadBusy(true);
        try {
          const result = await write('attachment/upload', taskId ? { projectId, taskId } : { projectId });
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          notify('success', t('file.uploaded'));
          await load(false);
        } catch (err) {
          notify('error', errorMessage(err));
        } finally {
          if (alive.current) setUploadBusy(false);
        }
      };

      const openPreview = async file => {
        if (previewingId) return;
        setPreviewingId(file.id);
        try {
          const result = await read('attachment/read', taskId ? { projectId, taskId, fileId: file.fileId } : { projectId, fileId: file.fileId });
          if (alive.current) { setPreview(result); notify('success', t('file.readSuccess')); }
        } catch (err) {
          notify('error', errorMessage(err));
        } finally {
          if (alive.current) setPreviewingId(null);
        }
      };

      return h(Fragment, null,
        h('div', { className: 'dsh-gp-files-toolbar' },
          h('div', { className: 'dsh-gp-section-title' }, h(IconFile, { size: 14 }), title),
          h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm dsh-gp-btn-primary', title: t('file.uploadHint'), disabled: uploadBusy, onClick: upload },
            uploadBusy ? h(Spinner, { small: true }) : h(IconUpload, { size: 13 }),
            uploadBusy ? t('file.uploading') : t('file.upload')
          )
        ),
        error ? h(ErrorBanner, { message: error, onRetry: () => load(false), retryLabel: t('common.retry') }) : null,
        phase === 'loading' && items.length === 0
          ? h(LoadingState, { label: t('file.loading') })
          : items.length === 0 && !error
            ? h(EmptyState, { title: t('file.empty'), desc: null })
            : h('div', { className: 'dsh-gp-files' },
                items.map(file => h('div', { key: file.id, className: 'dsh-gp-file-row' },
                  h('span', { className: 'dsh-gp-file-icon' }, h(IconFile, { size: 15 })),
                  h('div', { className: 'dsh-gp-file-info' },
                    h('div', { className: 'dsh-gp-file-name' }, file.fileName || file.fileId),
                    h('div', { className: 'dsh-gp-file-meta' }, [formatBytes(file.fileSize), actorLabel(file.uploadedById, auth, t), formatTime(t, file.createdAt)].filter(Boolean).join(' · '))
                  ),
                  h('button', { type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', disabled: Boolean(previewingId), onClick: () => openPreview(file) },
                    previewingId === file.id ? h(Spinner, { small: true }) : null,
                    previewingId === file.id ? t('file.reading') : t('file.read')
                  )
                ))
              ),
        h(AttachmentPreview, { t, preview, onClose: () => setPreview(null) })
      );
    }

    function MyTasksView({ t, auth, notify, read, write, onOpenProject, refreshTick }) {
      const [includeDone, setIncludeDone] = useState(false);
      const [boot] = useState(() => peekMineSnapshot(false));
      const [groups, setGroups] = useState(boot ? boot.groups : []);
      const [itemsCount, setItemsCount] = useState(boot ? boot.itemsCount : 0);
      const [total, setTotal] = useState(boot ? boot.total : 0);
      const [phase, setPhase] = useState(boot ? 'ready' : 'loading');
      const [error, setError] = useState('');
      const [movingId, setMovingId] = useState(null);
      const [movingStatus, setMovingStatus] = useState(null);
      const alive = useRef(true);
      const requestSeq = useRef(0);

      useEffect(() => {
        alive.current = true;
        return () => { alive.current = false; requestSeq.current += 1; };
      }, []);

      const load = useCallback(async initial => {
        const seq = ++requestSeq.current;
        if (initial) setPhase('loading');
        setError('');
        try {
          const allItems = [];
          const merged = new Map();
          let count = 0;
          for (let page = 1; page <= 200; page += 1) {
            const result = await read('mine/list', { includeDone, page, pageSize: 500 });
            if (!alive.current || seq !== requestSeq.current) return;
            const list = Array.isArray(result && result.items) ? result.items : [];
            const pageGroups = Array.isArray(result && result.groups) ? result.groups : [];
            allItems.push(...list);
            count = Number(result && result.total) || allItems.length;
            for (const group of pageGroups) {
              if (!merged.has(group.projectId)) merged.set(group.projectId, { ...group, items: [] });
              merged.get(group.projectId).items.push(...(Array.isArray(group.items) ? group.items : []));
            }
            if (list.length === 0 || allItems.length >= count) break;
          }
          if (!alive.current || seq !== requestSeq.current) return;
          setGroups([...merged.values()]);
          setItemsCount(allItems.length);
          setTotal(count);
          setPhase('ready');
        } catch (err) {
          if (!alive.current || seq !== requestSeq.current) return;
          setError(errorMessage(err));
          setPhase(previous => previous === 'loading' ? 'error' : previous);
        }
      }, [includeDone, read, refreshTick]);

      useEffect(() => { load(true); }, [load]);

      const quickMove = async (item, targetStatus) => {
        if (movingId) return;
        setMovingId(item.id);
        setMovingStatus(targetStatus);
        try {
          const result = await write('task/move', { projectId: item.projectId, taskId: item.id, status: targetStatus, sortBy: 'manual', beforeId: null });
          if (result && result.status === 'cancelled') {
            notify('info', t('write.cancelled'));
            return;
          }
          if (!result || result.status !== 'submitted') throw new Error(t('write.unexpected'));
          notify('success', t('mine.updatedToast'));
          await load(false);
        } catch (err) {
          notify('error', errorMessage(err));
        } finally {
          if (alive.current) { setMovingId(null); setMovingStatus(null); }
        }
      };

      return h(Fragment, null,
        h('div', { className: 'dsh-gp-toolbar dsh-gp-toolbar-spread' },
          h('div', { className: 'dsh-gp-toolbar-right' },
            h('strong', { style: { fontSize: '13px', fontWeight: 650 } }, t('mine.title')),
            phase === 'ready' ? h('span', { className: 'dsh-gp-section-hint' }, fill(t('mine.total'), { count: total })) : null
          ),
          h('div', { className: 'dsh-gp-toolbar-right' },
            h('label', { className: 'dsh-gp-check' },
              h('input', { type: 'checkbox', checked: includeDone, disabled: movingId !== null, onChange: event => setIncludeDone(event.target.checked) }),
              t('mine.includeDone')
            ),
            h('button', { type: 'button', className: 'dsh-gp-iconbtn dsh-gp-iconbtn-sm', title: t('common.refresh'), 'aria-label': t('common.refresh'), disabled: phase === 'loading' || movingId !== null, onClick: () => load(false) }, h(IconRefresh, { size: 15 }))
          )
        ),
        error ? h(ErrorBanner, { message: error, onRetry: () => load(false), retryLabel: t('common.retry') }) : null,
        phase === 'loading' && itemsCount === 0
          ? h(LoadingState, { label: t('mine.loading') })
          : phase === 'error' && itemsCount === 0
            ? null
            : groups.length === 0
              ? h(EmptyState, { title: t('mine.empty'), desc: null })
              : h(Fragment, null,
                  groups.map(group => h('section', { key: group.projectId, className: 'dsh-gp-group' },
                    h('div', { className: 'dsh-gp-group-head' },
                      h(IconProject, { size: 14 }),
                      h('span', { style: { minWidth: 0 } }, group.projectName || group.projectId),
                      h('span', { className: 'dsh-gp-project-key' }, group.projectKey || '')
                    ),
                    h('div', { className: 'dsh-gp-mine-list' },
                      (group.items || []).map(item => {
                        const status = statusOf(item);
                        const overdue = isOverdue(item);
                        const ancestors = Array.isArray(item.ancestorTitles) ? item.ancestorTitles.filter(Boolean) : [];
                        const editable = item.canEdit !== false;
                        return h('div', { key: item.id, className: 'dsh-gp-mine-item' },
                          h('div', { className: 'dsh-gp-mine-main' },
                            h('button', { type: 'button', className: 'dsh-gp-mine-open', title: t('mine.openTask'), onClick: () => onOpenProject({ id: item.projectId, name: item.projectName || group.projectName }, item.id) },
                              h('span', { className: 'dsh-gp-mine-title' }, '#' + item.nodeNo + ' ' + item.title),
                              ancestors.length > 0 ? h('span', { className: 'dsh-gp-mine-path' }, ancestors.join(' › ')) : null
                            ),
                            editable ? h(StatusSwitcher, { t, task: item, status, onMove: quickMove, busy: movingId === item.id }) : h(StatusChip, { value: status, label: t('status.' + status) })
                          ),
                          h('div', { className: 'dsh-gp-mine-meta' },
                            item.priority === 'high' ? h('span', { className: 'dsh-gp-chip dsh-gp-chip-high' }, t('priority.high')) : null,
                            item.due ? h('span', { className: cx('dsh-gp-due', overdue && 'dsh-gp-due-overdue') }, t('task.due') + ' ' + item.due + (overdue ? ' · ' + t('task.overdue') : '')) : null
                          ),
                          editable ? h('div', { className: 'dsh-gp-mine-actions' },
                            (BOARD_ACTIONS[status] || []).map(([target, labelKey]) => h('button', {
                              key: target, type: 'button', className: 'dsh-gp-btn dsh-gp-btn-sm', disabled: movingId === item.id, onClick: () => quickMove(item, target),
                            }, movingId === item.id && movingStatus === target ? h(Spinner, { small: true }) : null, t(labelKey)))
                          ) : null
                        );
                      })
                    )
                  )),
                  total > itemsCount ? h('div', { className: 'dsh-gp-section-hint' }, fill(t('mine.truncated'), { shown: itemsCount, total })) : null
                )
      );
    }

    function ProjectLauncher({ t, onOpen }) {
      const tr = typeof t === 'function' ? t : key => zh[key] || key;
      return h(Fragment, null,
        h('style', null, CSS),
        h('button', { type: 'button', className: 'dsh-gp-launch', title: tr('guide.description'), 'aria-label': tr('launch.label'), onClick: onOpen },
          h(IconProject, { size: 15 }),
          h('span', null, tr('launch.label'))
        )
      );
    }

    class ProjectManagerBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }

      static getDerivedStateFromError(error) {
        return { error };
      }

      componentDidCatch(error, info) {
        console.error('[general-project] UI render failed', error, info);
      }

      render() {
        if (this.state.error) {
          const tr = typeof this.props.t === 'function' ? this.props.t : key => zh[key] || key;
          return h('div', {
            role: 'alert',
            style: {
              flex: '1 1 auto', minHeight: 0, overflow: 'auto', padding: '20px',
              background: 'var(--dsw-alias-bg-base)', color: 'var(--dsw-alias-label-primary)',
              fontFamily: '"Microsoft YaHei UI","PingFang SC",system-ui,sans-serif', fontSize: '13px', lineHeight: 1.7,
            },
          },
            h('div', { style: { fontWeight: 650, fontSize: '15px', marginBottom: '6px' } }, tr('boundary.title')),
            h('div', { style: { color: 'var(--dsw-alias-label-secondary)' } }, tr('boundary.desc')),
            h('pre', { style: { margin: '12px 0', padding: '10px', borderRadius: '8px', background: 'var(--dsw-alias-bg-layer-1)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '12px' } }, errorMessage(this.state.error)),
            h('button', {
              type: 'button', onClick: () => this.setState({ error: null }),
              style: { padding: '5px 10px', borderRadius: '8px', border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-1)', color: 'var(--dsw-alias-label-primary)' },
            }, tr('boundary.retry'))
          );
        }
        return this.props.children;
      }
    }

    function ProjectManagerTab(props) {
      const t = typeof props.t === 'function' ? props.t : undefined;
      return h(ProjectManagerBoundary, { t }, h(App, { t }));
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'general-project: dictionaries');
        const t = ctx.locale.bind(NS);

        const definition = {
          id: TAB_ID,
          kind: KIND,
          keepMounted: true,
          title: () => t('guide.title'),
          guide: [{
            id: 'projects',
            order: 25,
            title: () => t('guide.title'),
            description: () => t('guide.description'),
            icon: IconProject,
          }],
        };
        ctx.effect(() => ctx.sidebarRightTabs.register(definition), 'general-project: right sidebar tab type');
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
          locale: NS,
        }, ProjectManagerTab)), 'general-project: right sidebar tab body');

        ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'general-project',
          order: 30,
          locale: NS,
          label: () => t('launch.label'),
        }, props => h(ProjectLauncher, { ...props, onOpen: () => ctx.sidebarRight.openTab(KIND) }))), 'general-project: conversation header entry');
        // Always mounted with the shell so confirmations also reach the user while the project panel is closed.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'general-project-confirm',
          locale: NS,
        }, () => h(ConfirmHost, { t }))), 'general-project: DSH confirmation dialog');
      },
    };
  },
});
