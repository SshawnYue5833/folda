Component({
  options: {
    addGlobalClass: true,
  },
  properties: {
    title: { type: String, value: '' },
    body: { type: String, value: '' },
    actionLabel: { type: String, value: '' },
    illustration: { type: String, value: '/assets/images/empty-diary.png' },
    compact: { type: Boolean, value: false },
  },
  methods: {
    onAction() {
      this.triggerEvent('action');
    },
  },
});
