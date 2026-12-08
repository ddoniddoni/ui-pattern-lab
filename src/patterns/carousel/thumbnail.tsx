const rooms = [
  { name: "다락방", price: "99,000원" },
  { name: "온돌방", price: "128,000원" },
  { name: "트윈룸", price: "115,000원" },
];

export default function CarouselThumbnail() {
  return (
    <div className="mini-carousel">
      <div className="mini-carousel-window">
        <div className="mini-carousel-strip">
          {rooms.map((room) => (
            <span key={room.name} className="mini-carousel-card">
              <i className="mini-carousel-photo" />
              <b>{room.name}</b>
              <small>{room.price}</small>
            </span>
          ))}
        </div>
      </div>
      <span className="mini-carousel-dots">
        {rooms.map((room) => (
          <i key={room.name} />
        ))}
      </span>
    </div>
  );
}
