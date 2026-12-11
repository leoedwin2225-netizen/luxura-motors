
import Link from "next/link";
import type { Car } from "@/types/database";
import { money, number } from "@/lib/format";

export default function CarCard({
  car,
  sellerVerified,
}: {
  car: Car;
  sellerVerified: boolean;
}) {
  const image =
    car.images?.[0] ||
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200";

  return (
    <Link href={`/cars/${car.id}`} className="car-card">
      <div className="car-photo">
        <img src={image} alt={car.title} />
        <span className="photo-tag">{car.year}</span>
      </div>

      <div className="car-info">
        {sellerVerified && (
          <div style={{ marginBottom: 10 }}>
            <span
              style={{
                display: "inline-block",
                color: "#e4c98f",
                border: "1px solid #9b8150",
                padding: "5px 9px",
                fontSize: 10,
                letterSpacing: 1.2,
                fontWeight: 700,
              }}
            >
              ✓ VERIFIED SELLER
            </span>
          </div>
        )}

        <div className="eyebrow">
          {car.brand} · {car.body_type}
        </div>

        <h3>{car.title}</h3>

        <div className="car-meta">
          {number(car.mileage)} km <span>·</span> {car.fuel}
          <span>·</span> {car.transmission}
        </div>

        <div className="car-bottom">
          <strong>{money(car.price)}</strong>
          <span>{car.location}</span>
        </div>
      </div>
    </Link>
  );
}
