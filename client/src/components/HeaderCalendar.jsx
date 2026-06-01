export default function HeaderCalendar({ selectedDate, onChangeDate }) {
  const days = [-2, -1, 0, 1, 2];

  return (
    <div className="flex justify-center gap-2 p-4">
      {days.map((offset) => {
        const date = new Date();
        date.setDate(date.getDate() + offset);

        const isActive =
          date.toDateString() === selectedDate.toDateString();

        return (
          <button
            key={offset}
            onClick={() => onChangeDate(date)}
            className={`px-3 py-2 rounded-xl text-sm transition
              ${isActive ? "bg-black text-white" : "bg-gray-100"}`}
          >
            {date.getDate()}
          </button>
        );
      })}
    </div>
  );
}