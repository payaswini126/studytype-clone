import app from './app.js';

const port = Number(process.env.PORT || 4871);
app.listen(port, () => console.log(`StudyKite API on http://localhost:${port}`));
