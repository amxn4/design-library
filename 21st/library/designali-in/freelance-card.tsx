"use client" 

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { BookmarkPlus, Calendar, Clock, Heart, MessageCircle, Star } from "lucide-react"
import Image from "next/image"

interface FreelancerCardProps {
  name: string
  title: string
  skills: string[]
  rating: number
  reviews: number
  hourlyRate: number
  availability: string
  imageUrl: string
}

function FreelancerCard({
  name,
  title,
  skills,
  rating,
  reviews,
  hourlyRate,
  availability,
  imageUrl,
}: FreelancerCardProps) {
  return (
    <Card className="w-full overflow-hidden border-gray-200 shadow-md hover:shadow-lg transition-shadow">
      <CardHeader className="p-0">
        <div className="relative h-32 bg-gradient-to-r from-teal-500 to-emerald-500">
          <div className="absolute -bottom-12 left-6">
            <div className="relative h-24 w-24 rounded-full border-4 border-white overflow-hidden bg-white">
              <Image src={imageUrl || "/placeholder.svg"} alt={name} fill className="object-cover" />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-16 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-gray-600">{title}</p>
          </div>
          <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full text-green-700 text-xs font-medium">
            <Clock className="h-3 w-3" />
            <span>{availability}</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="bg-gray-100 hover:bg-gray-200 text-gray-800">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex items-center ">
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 font-medium">{rating}</span>
            <span className="ml-1 text-gray-500">({reviews} reviews)</span>
          </div>
          <Separator orientation="vertical" className="h-5" />
          <div className="font-medium">${hourlyRate}/hr</div>
        </div>
      </CardContent>
      <Separator />
      <CardFooter className="flex justify-between p-4">
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-9 w-9 rounded-full">
            <Heart className="h-4 w-4" />
            <span className="sr-only">Add to favorites</span>
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-9 rounded-full">
            <BookmarkPlus className="h-4 w-4" />
            <span className="sr-only">Save profile</span>
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-1">
            <Calendar className="h-4 w-4" />
            <span>Schedule</span>
          </Button>
          <Button className="gap-1 bg-teal-600 hover:bg-teal-700">
            <MessageCircle className="h-4 w-4" />
            <span>Contact</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

export { FreelancerCard }
